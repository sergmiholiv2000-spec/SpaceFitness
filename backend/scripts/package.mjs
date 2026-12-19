// Собирает каждую Cloud Function в один CommonJS-бандл (dist/<fn>.js).
import { build } from 'esbuild'
import { readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const functionsDir = join(root, 'functions')
const outDir = join(root, 'dist')

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })

const fns = readdirSync(functionsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)

for (const fn of fns) {
  const outfile = join(outDir, `${fn}.js`)
  await build({
    entryPoints: [join(functionsDir, fn, 'index.ts')],
    outfile,
    bundle: true,
    platform: 'node',
    target: 'node20',
    format: 'cjs',
    // Все зависимости — чистый JS, бандлим целиком (включая ydb-sdk и его
    // опциональную интеграцию с metadata-token-service из SDK Яндекса).
    external: [],
    sourcemap: false,
    minify: false,
  })
  // Точка входа для рантайма: <fn>.handler
  console.log('built', fn, '->', outfile, '(entry: ' + fn + '.handler)')
}

writeFileSync(
  join(outDir, 'package.json'),
  JSON.stringify(
    {
      name: 'zhmi-fn',
      type: 'commonjs',
      dependencies: { 'ydb-sdk': '^5.11.1', jsonwebtoken: '^9.0.2' },
    },
    null,
    2,
  ),
)
console.log('done:', fns.length, 'functions')
