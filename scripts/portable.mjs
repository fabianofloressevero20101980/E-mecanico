import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises'
import { build } from 'vite'
import { extname } from 'node:path'
import assert from 'node:assert/strict'

// Um arquivo autônomo para navegadores que permitem abrir HTML local com JavaScript.
const result = await build({
  mode: 'teste',
  publicDir: 'public',
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: 100000,
    rollupOptions: { output: { inlineDynamicImports: true } },
    chunkSizeWarningLimit: 950,
  },
})
const one = (extension) => {
  const files = result.output.filter((file) => file.fileName.endsWith(extension))
  assert.equal(files.length, 1, 'Saída inesperada para ' + extension)
  return files[0].code ?? files[0].source
}
async function uri(file) {
  const type = { '.png': 'png', '.svg': 'svg+xml', '.webp': 'webp' }[extname(file)]
  assert.ok(type, file)
  return 'data:image/' + type + ';base64,' + (await readFile('public' + file)).toString('base64')
}
const images = {}
for (const name of [
  '/marca.svg',
  '/iveco.png',
  '/caminhao.png',
  ...(await readdir('public/pecas')).map((p) => '/pecas/' + p),
]) {
  images[name] = await uri(name)
}
const css = one('.css').replaceAll('/oficina.png', await uri('/oficina.png'))
assert.doesNotMatch(css, /url\((?!['"]?data:)/)
const script = one('.js').replace(/<\/script/gi, '<\\/script')
const notices = (await readFile('AVISOS.txt', 'utf8')).replaceAll('--', '- -')
const page = (await readFile('index.html', 'utf8'))
  .replace(/<link [^>]+>/g, '')
  .replace(/<title>.+<\/title>/, '<title>Eixo 3D · Teste local</title>')
  .replace('</head>', () => '<style>' + css + '</style></head>')
  .replace(
    /<script [^>]+><\/script>/,
    () =>
      '<noscript>Abra este arquivo em um navegador com JavaScript habilitado.</noscript>\n' +
      '<script type="module">const __EIXO_IMAGES__=' +
      JSON.stringify(images) +
      ';\n' +
      script +
      '</script>\n<!--\n' +
      notices +
      '\n-->',
  )
assert.doesNotMatch(page, /<script[^>]+ src=|<link [^>]+href=/i)
await mkdir('dist-teste-local', { recursive: true })
await writeFile('dist-teste-local/Eixo-3D-Teste.html', page)
