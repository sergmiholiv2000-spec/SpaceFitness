#!/usr/bin/env node
// Деплой «ЖМИ» в Yandex Cloud.
// Требует установленный yc CLI и `yc init`. Также нужен ydb CLI для схемы.
//
//   YC_FOLDER_ID=... YC_SA_ID=... YDB_ENDPOINT=... YDB_DATABASE=... JWT_SECRET=... \
//   node scripts/deploy.mjs
//
// Идемпотентно: создаёт функции/шлюз, если их нет; иначе создаёт новую версию.
import { execFileSync } from 'node:child_process'
import { readdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const dist = join(root, 'dist')
const isWin = process.platform === 'win32'

const env = process.env
const need = (n) => {
  if (!env[n]) {
    console.error(`✗ Не задано окружение: ${n}`)
    process.exit(1)
  }
  return env[n]
}

const FOLDER = need('YC_FOLDER_ID')
const SA_ID = need('YC_SA_ID')
const YDB_ENDPOINT = need('YDB_ENDPOINT')
const YDB_DATABASE = need('YDB_DATABASE')
const JWT_SECRET = need('JWT_SECRET')

function run(cmd, args) {
  console.log('\n$', cmd, args.join(' '))
  return execFileSync(cmd, args, {
    stdio: ['inherit', 'pipe', 'inherit'],
    shell: isWin,
  }).toString()
}

function runInherit(cmd, args) {
  console.log('\n$', cmd, args.join(' '))
  execFileSync(cmd, args, { stdio: 'inherit', shell: isWin })
}

const FN_ENV = [
  `YDB_ENDPOINT=${YDB_ENDPOINT}`,
  `YDB_DATABASE=${YDB_DATABASE}`,
  `JWT_SECRET=${JWT_SECRET}`,
].join(',')

// 1. Сборка бандлов
runInherit('node', [join(root, 'scripts', 'package.mjs')])

// 2. Схема YDB
if (existsSync(join(root, 'schema.yql'))) {
  runInherit('ydb', [
    'yql', '--endpoint', YDB_ENDPOINT, '--database', YDB_DATABASE,
    '-f', join(root, 'schema.yql'),
  ])
}

// 3. Функции
const fns = readdirSync(dist, { withFileTypes: true })
  .filter((d) => d.isFile() && d.name.endsWith('.js'))
  .map((d) => d.name.replace(/\.js$/, ''))

const fnIds = {}
for (const fn of fns) {
  const name = `zhmi-${fn}`
  // Создать функцию, если её ещё нет (ошибка «уже существует» нас не смущает)
  try {
    run('yc', ['serverless', 'function', 'create', '--name', name, '--folder-id', FOLDER])
  } catch {
    console.log(`  (функция ${name} уже существует)`)
  }

  const zip = join(dist, `${fn}.zip`)
  runInherit('node', [join(root, 'scripts', 'zip.mjs'), fn, zip])

  const out = run('yc', [
    'serverless', 'function', 'version', 'create',
    '--function-name', name,
    '--runtime', 'nodejs20',
    '--entry-point', `${fn}.handler`,
    '--source-path', zip,
    '--service-account-id', SA_ID,
    '--environment', FN_ENV,
    '--format', 'json',
  ])
  try {
    const parsed = JSON.parse(out)
    fnIds[fn] = parsed.id
  } catch {
    /* ignore */
  }
  console.log(`✓ версия ${name} задеплоена`)
}

// 4. API Gateway — подставляем id функций в спецификацию
const specTemplate = readFileSync(join(root, 'api-gateway.yaml'), 'utf-8')
const specRendered = specTemplate
  .replace(/\$\{AUTH_FN_ID\}/g, fnIds.auth ?? '')
  .replace(/\$\{SESSIONS_FN_ID\}/g, fnIds.sessions ?? '')
  .replace(/\$\{MESSAGES_FN_ID\}/g, fnIds.messages ?? '')
  .replace(/\$\{CLIENTS_FN_ID\}/g, fnIds.clients ?? '')
  .replace(/\$\{REACTIONS_FN_ID\}/g, fnIds.reactions ?? '')
  .replace(/\$\{SA_ID\}/g, SA_ID)
const spec = join(dist, 'api-gateway.rendered.yaml')
writeFileSync(spec, specRendered)

try {
  run('yc', ['serverless', 'api-gateway', 'create',
    '--name', 'zhmi-api', '--spec', spec, '--folder-id', FOLDER])
} catch {
  run('yc', ['serverless', 'api-gateway', 'update',
    '--name', 'zhmi-api', '--spec', spec])
}

console.log('\n════════════════════════════════════════')
console.log('Готово! Подставьте id функций в api-gateway.yaml:')
for (const [fn, id] of Object.entries(fnIds)) {
  console.log(`  ${fn.toUpperCase()}_FN_ID = ${id}`)
}
console.log('════════════════════════════════════════')
