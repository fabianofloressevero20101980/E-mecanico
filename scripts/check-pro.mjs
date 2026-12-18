import { chromium } from 'playwright'
import { preview } from 'vite'
import { strict as assert } from 'node:assert'
import { mkdir } from 'node:fs/promises'
const out = process.env.QA_DIR || 'test-results'
await mkdir(out, { recursive: true })
const server = await preview({ preview: { host: '127.0.0.1', port: 3491, strictPort: true } })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--enable-unsafe-swiftshader'],
})
const ctx = await browser.newContext({ viewport: { width: 1440, height: 960 }, acceptDownloads: true })
const p = await ctx.newPage()
const errors = []
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.log(e.message)
})
p.on('dialog', async (d) => {
  errors.push(d.message())
  await d.dismiss()
})
p.setDefaultTimeout(15000)
const $ = (s) => p.locator(s)
const txt = (s) => p.getByText(s, { exact: true }).filter({ visible: true }).first()
const click = (s) => txt(s).click()
const shot = async (n) => {
  await p.waitForTimeout(200)
  await p.screenshot({
    path: out + '/' + n + '.png',
    fullPage: !['celular', 'claro', 'lab'].includes(n),
  })
  console.log(n)
}
async function width(width, height = 844) {
  await p.setViewportSize({ width, height })
  await p.waitForTimeout(120)
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'overflow ' + width,
  )
}
try {
  await p.goto('http://127.0.0.1:3491/')
  await txt('Painel da frota').waitFor()
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await shot('painel')
  const stale = await ctx.newPage()
  await stale.goto('http://127.0.0.1:3491/')
  await stale.getByText('Novo checklist', { exact: true }).click()
  await stale.getByText('Personalizar', { exact: true }).click()
  for (const w of [1200, 1080, 941, 800, 540, 320, 390]) await width(w)
  await shot('celular')
  await p.getByLabel('Alternar tema').click()
  await p.getByLabel('Região Admissão e turbo').click()
  await shot('claro')
  await click('Mais')
  await p.getByLabel('Idioma').selectOption('es-ES')
  await click('Vista general')
  await txt('Panel de flota').waitFor()
  await click('Más')
  await p.getByLabel('Idioma').selectOption('en-US')
  await click('Overview')
  await txt('Fleet overview').waitFor()
  await click('More')
  await p.getByLabel('Language').selectOption('pt-BR')
  await click('Visão geral')
  await p.getByLabel('Alternar tema').click()
  await click('Novo checklist')
  await click('Personalizar')
  await p.getByLabel('Novo item').fill('Fixação da caixa')
  await click('Incluir item')
  await click('Salvar modelo')
  await txt('Modelo salvo').waitFor()
  const conflict = stale.waitForEvent('dialog').then(async (d) => {
    await d.dismiss()
    assert.match(d.message(), /Outra aba alterou os dados/)
  })
  await stale.getByText('Salvar modelo', { exact: true }).click()
  await conflict
  await stale.close()

  await p.getByLabel('Quilometragem (km)').fill('400')
  for (const row of await $('.finding select').all()) await row.selectOption('observed')
  await $('.finding select').first().selectOption('critical')
  await $('.finding input').first().fill('Aviso no painel')
  await $('.photos input').setInputFiles('public/icone-192.png')
  await $('.photos button img').first().waitFor()
  await shot('checklist')
  await click('Salvar inspeção')
  await $('details.event summary').first().click()
  await click('Gerar OS do checklist')
  await p.getByLabel('Número da OS').fill('OS-EXEMPLO')
  await p.getByLabel('Mão de obra').fill('120,50')
  await click('Adicionar peça')
  await $('.partLine input').first().fill('Componente A')
  await $('.partLine input').nth(1).fill('2')
  await $('.partLine input').last().fill('35,25')
  await $('.photos input').setInputFiles('public/icone-192.png')
  await $('.photos img').first().waitFor()
  await shot('os')
  await click('Salvar OS')
  await txt('OS-EXEMPLO').waitFor()
  await ctx.setOffline(true)
  await p.reload({ waitUntil: 'domcontentloaded' })
  await txt('Painel da frota').waitFor()
  await click('Inspeções pendentes')
  assert.match(await $('.breakdown').innerText(), /Iveco S-Way/)
  assert.match(await $('.dashboard .caution').innerText(), /Iveco S-Way/)
  await $('.breakdown > button').first().click()
  await txt('OS-EXEMPLO').click()
  assert.equal(await $('details.event[open] .photos button img').count(), 1)
  await click('Editar ou encerrar')
  await p.getByLabel('Encerrar com desfecho').check()
  await p.getByLabel('Serviço executado').fill('Verificação documentada')
  await click('Salvar e encerrar OS')
  await txt('OS-EXEMPLO').waitFor()
  assert.match(await $('.balance').innerText(), /191,00/)
  await $('.dock button').first().click()
  await click('Custo realizado')
  assert.match(await $('.breakdown').innerText(), /191,00/)
  assert.equal(await $('.dashboard .caution').count(), 0)
  await click('Custo realizado')
  await p.getByLabel('Foto do veículo').setInputFiles('public/icone-192.png')
  await $('.mapping').waitFor()
  await $('.mapping').click({ position: { x: 105, y: 105 } })
  await click('Salvar pontos')
  await txt('Marcar regiões').waitFor()
  await p.reload()
  await p.getByLabel('Região Arrefecimento').waitFor()
  await click('Simular')
  await $('.tools').waitFor({ timeout: 60000 })
  await click('5 passos')
  await click('Fluxo na colmeia')
  await $('.reading').waitFor()
  await shot('bancada')
  await width(1440, 960)
  await p.evaluate(() => window.scrollTo(0, 0))
  await shot('lab')
  await click('Como interpretar os índices')
  await txt('OpenStax · College Physics 2e, seção 14.6').waitFor()
  await click('Desafio de diagnóstico')
  await width(320, 755)
  await click('Fluxo na colmeia')
  await p.getByRole('combobox', { name: 'Hipótese' }).selectOption('fan')
  await p.getByLabel('Evidência principal').selectOption('air')
  assert.ok(await txt('Conferir hipótese').isDisabled())
  await click('Vazão da bomba')
  await click('Resposta da válvula')
  const rows = await $('.testPair').all()
  const changed = []
  for (const row of rows) changed.push(!(await row.innerText()).includes('Δ 0'))
  const winner = changed.indexOf(true)
  assert.ok(winner >= 0)
  await p.getByRole('combobox', { name: 'Hipótese' }).selectOption(['fan', 'pump', 'valve'][winner])
  await p.getByLabel('Evidência principal').selectOption(['air', 'circulation', 'opening'][winner])
  await click('Conferir hipótese')
  await txt('Hipótese e evidência corretas.').waitFor()
  await width(1440, 960)
  await p.evaluate(() => window.scrollTo(0, 0))
  await shot('desafio')
  await click('Examinar na bancada 3D')
  await txt('Desafio de diagnóstico').waitFor()
  await click('Modelos 3D')
  const geometry = Buffer.from(new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]).buffer)
  const json = {
    asset: { version: '2.0' },
    scene: 0,
    scenes: [{ nodes: [0] }],
    nodes: [{ mesh: 0 }],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 } }] }],
    buffers: [
      { uri: 'data:application/octet-stream;base64,' + geometry.toString('base64'), byteLength: 36 },
    ],
    bufferViews: [{ buffer: 0, byteLength: 36 }],
    accessors: [
      { bufferView: 0, componentType: 5126, count: 3, type: 'VEC3', min: [0, 0, 0], max: [1, 1, 0] },
    ],
  }
  await p.getByLabel('Abrir modelo').setInputFiles({
    name: 'exemplo.gltf',
    mimeType: 'model/gltf+json',
    buffer: Buffer.from(JSON.stringify(json)),
  })
  await txt('Restaurar vista').waitFor()
  await click('Restaurar vista')
  const external = { ...json, buffers: [{ byteLength: 36, uri: 'load.bin' }] }
  await p.getByLabel('Abrir modelo').setInputFiles({
    name: 'externo.gltf',
    mimeType: 'model/gltf+json',
    buffer: Buffer.from(JSON.stringify(external)),
  })
  await txt('Recursos externos bloqueados. Exporte o arquivo com dados incorporados.').waitFor()
  const encoded = JSON.stringify({ ...json, buffers: [{ byteLength: 36 }] })
  const definition = Buffer.from(encoded.padEnd(Math.ceil(encoded.length / 4) * 4))
  const header = Buffer.alloc(20)
  header.writeUInt32LE(0x46546c67, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(28 + definition.length + geometry.length, 8)
  header.writeUInt32LE(definition.length, 12)
  header.writeUInt32LE(0x4e4f534a, 16)
  const bin = Buffer.alloc(8)
  bin.writeUInt32LE(geometry.length, 0)
  bin.writeUInt32LE(0x004e4942, 4)
  await p.getByLabel('Abrir modelo').setInputFiles({
    name: 'exemplo.glb',
    mimeType: 'model/gltf-binary',
    buffer: Buffer.concat([header, definition, bin, geometry]),
  })
  await txt('Restaurar vista').waitFor()
  await click('Garagem')
  await click('Adicionar veículo')
  await p.getByLabel('Marca e modelo', { exact: true }).fill('Exemplo da frota')
  await click('Salvar e selecionar')
  await txt('Painel da frota').waitFor()
  assert.doesNotMatch(await $('.metrics').innerText(), /191,00/)
  await p.reload()
  await txt('Painel da frota').waitFor()
  assert.equal(await $('.truckSwitch b').innerText(), 'Exemplo da frota')
  assert.deepEqual(errors, [])
  console.log('Fluxos de frota, oficina, modelos e PWA offline verificados.')
} catch (e) {
  await shot('falha')
  throw e
} finally {
  await browser.close()
  await server.close()
}
