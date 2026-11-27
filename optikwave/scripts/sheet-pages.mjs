// After the build: one folder per datasheet, so /datasheet/<id>/ is a real address
// with its own title. The page script reads the id from the path.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const src = readFileSync(new URL('../src/datasheets.ts', import.meta.url), 'utf8')
const list = src.slice(src.indexOf('export const sheets'), src.indexOf('export const sheetById'))
const pairs = [...list.matchAll(/^ {4}id: '([a-z0-9-]+)',\n {4}name: '([^']+)'/gm)].map((m) => [m[1], m[2]])
const html = readFileSync('dist/datasheet/index.html', 'utf8')
for (const [id, name] of pairs) {
  mkdirSync(`dist/datasheet/${id}`, { recursive: true })
  writeFileSync(`dist/datasheet/${id}/index.html`, html.replace(/<title>.*<\/title>/, `<title>${name} datasheet · OptikWave (design concept)</title>`))
}
console.log(`datasheet pages: ${pairs.map((p) => p[0]).join(', ')}`)
