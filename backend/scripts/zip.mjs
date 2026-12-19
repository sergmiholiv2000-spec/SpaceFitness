// Упаковывает собранную функцию в zip: dist/<fn>.js + package.json.
// Бандл самодостаточен (все зависимости зашиты esbuild), node_modules не нужен.
// Usage: node zip.mjs <fnName> <outZip>
import { writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'

const __dirname = dirname(fileURLToPath(import.meta.url))
const dist = join(__dirname, '..', 'dist')
const [fn, out] = process.argv.slice(2)
if (!fn || !out) {
  console.error('Usage: node zip.mjs <fnName> <outZip>')
  process.exit(1)
}

// package.json для рантайма (type: commonjs).
const pkgPath = join(dist, 'package.json')
writeFileSync(pkgPath, JSON.stringify({ name: 'zhmi-fn', version: '0.1.0', type: 'commonjs' }, null, 2))

const items = [join(dist, `${fn}.js`), pkgPath]
const isWin = process.platform === 'win32'
if (isWin) {
  const list = items.map((i) => `'${i}'`).join(',')
  execFileSync(
    'powershell',
    ['-NoProfile', '-Command', `Compress-Archive -Path ${list} -DestinationPath '${out}' -Force`],
    { stdio: 'inherit' },
  )
} else {
  execFileSync('zip', ['-j', '-q', out, ...items], { stdio: 'inherit' })
}
console.log('zipped', out)
