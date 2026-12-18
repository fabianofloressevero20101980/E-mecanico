const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const out = process.env.QA_DIR || 'test-results/legacy'
const fs = require('node:fs/promises')
async function run() {
  const { preview } = await import('vite')
  const server = await preview({ preview: { host: '127.0.0.1', port: 3492, strictPort: true } })
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
    args: ['--enable-unsafe-swiftshader', '--no-sandbox'],
  })
  const errors = []
  try {
    await fs.mkdir(out, { recursive: true })
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 960 },
      acceptDownloads: true,
    })
    const p = await ctx.newPage()
    const $ = (s) => p.locator(s)
    const click = async (s) => $(s).first().click({ timeout: 20000 })
    const text = async (s) => p.getByText(s, { exact: true }).first().click({ timeout: 20000 })
    async function shot(n) {
      await p.waitForTimeout(330)
      await p.screenshot({
        path: out + '/' + n + '.png',
        fullPage: n === 'desktop' || n === 'diagnosis',
      })
      console.log(n)
    }
    async function width(w, h = 860) {
      await p.setViewportSize({ width: w, height: h })
      await p.waitForTimeout(270)
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        'overflow ' + w,
      )
    }
    p.on('pageerror', (e) => {
      errors.push(e.message)
      console.log(e.message)
    })
    p.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 200))
    })
    const res = await p.goto('http://127.0.0.1:3492/', { waitUntil: 'domcontentloaded' })
    assert.equal(res.status(), 200)
    console.log(await p.title())
    const menu = async (label) => {
      if (p.viewportSize().width <= 900) await p.locator('.dock').getByText('Mais').click()
      await p.locator('.rail').getByText(label, { exact: true }).click()
    }
    await menu('Catálogo 3D')
    await p.evaluate(() => document.fonts.ready)
    await $('.tools').waitFor({ timeout: 65000 })
    await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
    await shot('desktop')
    for (const w of [1200, 1024, 940, 820, 768, 600, 360, 320, 390]) await width(w)
    await shot('mobile')
    await click('button[aria-label="Ver Elemento filtrante"]')
    await text('Isolar peça')
    await shot('isolated')
    await text('Mostrar conjunto')
    await text('Todos os componentes')
    await text('Montada')
    await p.waitForTimeout(450)
    await shot('closed')
    await text('Explodida')
    await click('[aria-label="Tela cheia"]')
    await click('[aria-label="Girar 30 graus"]')
    await click('[aria-label="Aproximar"]')
    await click('[aria-label="Restaurar vista"]')
    await click('[aria-label="Sair da tela cheia"]')
    await click('.quickSearch')
    await $('dialog input').fill('burro')
    await click('.resultList button')
    await $('h2:has-text("Motor de partida")').first().waitFor()
    await text('Todos os componentes')
    for (let i = 0; i < 6; i++) await click('.track button:nth-child(' + (i + 1) + ')')
    await menu('Diagnóstico')
    await shot('safe')
    await text('Estou parado, sem sinal de risco')
    await text('Perda de força')
    await text('Nas subidas ou com carga')
    await $('textarea').fill('Apenas sob carga')
    await shot('context')
    await text('Salvar no histórico')
    await shot('record')
    const download = p.waitForEvent('download')
    await text('Baixar relato')
    await (await download).saveAs(out + '/relato.txt')
    assert((await fs.readFile(out + '/relato.txt', 'utf8')).includes('Apenas sob carga'))
    await text('Registrar desfecho')
    await $('textarea').fill('Simulação concluída')
    await text('Salvar e encerrar')
    await text('Reabrir')
    await click('.relevant')
    await text('Voltar ao relato')
    await menu('Garagem')
    await text('Adicionar veículo')
    await $('input').nth(0).fill('Mercedes-Benz Actros 2651')
    await $('input').nth(1).fill('2023')
    await text('Salvar e selecionar')
    await $('header b:has-text("Actros")').waitFor()
    await ctx.setOffline(true)
    await p.reload({ waitUntil: 'domcontentloaded' })
    await $('header b:has-text("Actros")').waitFor()
    await menu('Histórico')
    await text('Perda de força')
    await text('Apenas sob carga')
    await menu('Diagnóstico')
    await text('Estou parado, sem sinal de risco')
    await text('Temperatura alta')
    await $('h2:has-text("Acione assistência")').waitFor()
    await shot('risk')
    await menu('Catálogo 3D')
    await $('.tools').waitFor({ timeout: 60000 })
    await shot('offline')
    await menu('Garagem')
    await shot('garage')
    await ctx.setOffline(false)
    await width(1440, 900)
    await menu('Diagnóstico')
    await shot('diagnosis')
    const second = await browser.newContext({
      viewport: { width: 375, height: 760 },
      hasTouch: true,
      isMobile: true,
    })
    await second.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null
    })
    const old = await second.newPage()
    await old.goto('http://127.0.0.1:3492/')
    await old.locator('.dock').getByText('Catálogo 3D').tap()
    await old.getByText('Vista 2D', { exact: false }).first().waitFor()
    await old.locator('.partlist button').nth(1).tap()
    await old.getByText('Isolar peça').tap()
    await old.getByText('Mostrar conjunto').waitFor()
    await second.close()
    assert.deepEqual(errors, [])
    console.log('Fluxos validados')
  } finally {
    await browser.close()
    await server.close()
  }
}
run().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
