import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import { writeFile, mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
const server = await createServer({ server: { port: 3192, host: '127.0.0.1', strictPort: true } })
await server.listen()
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
})
try {
  const page = await browser.newPage()
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text())
  })
  await page.goto('http://127.0.0.1:3192/scripts/render.html')
  await page.evaluate(async () => {
    window.draw = (await import('/scripts/renders.ts')).draw
  })
  await mkdir('public/pecas', { recursive: true })
  for (let s = 0; s < 6; s++) {
    for (let i = -3; i < 8; i++) {
      const key = i === -3 ? 'open' : i === -2 ? 'closed' : i === -1 ? 'set' : i
      const data = await page.evaluate(([s, i]) => window.draw(s, i, i === -3, i < -1), [s, i])
      if (data.length < 300) throw new Error('Empty image: ' + s + ' ' + key)
      await writeFile('public/pecas/' + s + '-' + key + '.webp', Buffer.from(data, 'base64'))
    }
    console.log('Cena ' + s)
  }
} finally {
  await browser.close()
  await server.close()
}
