import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const html = await readFile('dist-teste-local/Eixo-3D-Teste.html', 'utf8')
const out = await mkdtemp(join(tmpdir(), 'eixo-teste-'))
console.log(out)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    offline: true,
  })
  const errors = []
  page.on('pageerror', (e) => {
    console.log(e.message.slice(0, 200))
    errors.push(e.message)
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) errors.push(r.url().slice(0, 90))
  })
  page.setDefaultTimeout(18000)
  const click = (name) => page.getByText(name, { exact: true }).filter({ visible: true }).first().tap()
  const shot = async (name) => {
    await page.waitForTimeout(300)
    await page.screenshot({ path: join(out, name + '.png') })
    console.log(name)
  }
  await page.setContent(html)
  await click('Mais')
  await click('Casos guiados')
  await page.locator('.trialGrid').waitFor()
  await page.locator('.tools').waitFor({ timeout: 45000 })
  for (const [width, height] of [
    [1440, 940],
    [1024, 870],
    [920, 830],
    [820, 960],
    [320, 685],
    [360, 740],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(200)
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.documentElement.scrollWidth <= window.visualViewport.width + 1,
      ),
      'Largura ' + width,
    )
    if ([1440, 320, 390].includes(width)) await shot('tela' + width)
  }
  await page.getByRole('button', { name: 'Ver Elemento filtrante' }).tap()
  await click('Isolar peça')
  await page.getByText('Mostrar conjunto').waitFor()
  await click('Mais')
  await click('Casos guiados')
  await click('Iniciar simulação')
  await shot('caso')
  await click('Também no plano')
  await page.locator('.relevant').getByText('Sensor de pressão').waitFor()
  await click('Voltar')
  await click('Nas subidas ou com carga')
  await shot('resultado')
  await page.locator('.partPreview button.relevant').tap()
  await page.locator('.partPreview .tools').waitFor({ timeout: 45000 })
  await page.getByRole('button', { name: 'Girar 30 graus' }).tap()
  await page.locator('.partPreview .stage').scrollIntoViewIfNeeded()
  await shot('peca')
  await page.locator('.partPreview button.relevant').tap()
  await click('Salvar simulação')
  await shot('relato')
  const download = page.waitForEvent('download')
  await click('Baixar relato')
  const data = await readFile(await (await download).path(), 'utf8')
  assert.match(data, /CASO FICTÍCIO/)
  assert.match(data, /filtro saturado/)
  await page.locator('.relevant').tap()
  await page.getByRole('heading', { name: 'Elemento filtrante' }).waitFor()
  await click('Voltar ao relato')
  await click('Testar outro caso')
  await page.locator('.modelLink').getByText('Baterias').waitFor()
  await click('Iniciar simulação')
  await click('Piora progressiva')
  await click('Salvar simulação')
  await click('Testar outro caso')
  await click('Iniciar simulação')
  await page.getByText('Acione assistência', { exact: true }).waitFor()
  assert.equal(await page.locator('.relevant').count(), 0)
  await shot('alerta')
  await click('Salvar simulação')
  await click('Testar outro caso')
  await page.getByText('3 de 3 salvos').waitFor()
  await click('Partida lenta')
  await page.getByRole('button', { name: 'Ver Bateria', exact: true }).tap()
  await page.getByRole('heading', { name: 'Bateria', exact: true }).waitFor()
  await click('Mais')
  await click('Diagnóstico')
  await click('Há risco ou estou em dúvida')
  await page.getByText('Acione assistência', { exact: true }).waitFor()
  assert.equal(await page.locator('.relevant').count(), 0)
  await page.reload()
  await page.setContent(html)
  await click('Mais')
  await click('Casos guiados')
  await page.getByText('0 de 3 salvos').waitFor()
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null
  })
  await page.reload()
  await page.setContent(html)
  await click('Mais')
  await click('Casos guiados')
  await page.getByText(/Vista 2D/).waitFor()
  await page.locator('.modelLink').tap()
  await click('Elemento filtrante')
  await click('Isolar peça')
  await page.waitForFunction(() => document.querySelector('.still')?.naturalWidth > 0)
  assert.deepEqual(errors, [])
  console.log('Três simulações, exportação, seleção 3D e alternativa 2D verificadas sem internet.')
} finally {
  await browser.close()
}
