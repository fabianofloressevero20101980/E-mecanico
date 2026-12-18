import { useState } from 'react'
import {
  Truck as TruckIcon,
  Wrench,
  ClipboardCheck,
  Wallet,
  Plus,
  ChevronRight,
  Camera,
  Wind,
  Fan,
  BatteryCharging,
  Disc3,
  ShieldAlert,
  Box,
  FlaskConical,
  MapPin,
  RotateCcw,
} from 'lucide-react'
import { asset, type Truck } from '../catalog'
import { belongs, meter, summarize, subtotal, type Journal, type Position } from '../domain/workshop'
import { useText } from '../ui/locale'
import { compress, Photo } from '../platform/media'
import type { Save } from '../platform/journal'
import type { Page } from '../store'
const regions = [
  {
    id: 'front',
    name: 'Arrefecimento',
    icon: Fan,
    x: 29,
    y: 63,
    part: 'radiator.core',
    fault: 'fan',
    detail:
      'A troca térmica depende do fluxo de ar e da circulação do fluido. Na bancada, compare ventilação, bomba e válvula.',
  },
  {
    id: 'cab',
    name: 'Admissão e turbo',
    icon: Wind,
    x: 58,
    y: 36,
    part: 'intake.cooler',
    fault: 'leak',
    detail:
      'Compare a restrição antes do compressor com uma perda de pressão entre o turbo e o coletor.',
  },
  {
    id: 'side',
    name: 'Partida e carga',
    icon: BatteryCharging,
    x: 64,
    y: 76,
    part: 'battery.ground',
    fault: 'ground',
    detail:
      'A queda de tensão na alimentação ou no retorno pode reduzir a energia entregue ao motor de partida.',
  },
  {
    id: 'wheel',
    name: 'Rodas e freios',
    icon: Disc3,
    x: 81,
    y: 75,
    part: '',
    fault: '',
    detail:
      'Perda de frenagem, ruído pneumático desconhecido ou dano em roda exigem assistência. Não tente reproduzir a falha.',
  },
] as const
export function Dashboard({
  truck,
  trucks,
  journal,
  save,
  to,
  part,
  train,
  order,
  openVehicle,
}: {
  truck: Truck
  trucks: Truck[]
  journal: Journal
  save: Save
  to: (p: Page) => void
  part: (id: string) => void
  train: (id: string) => void
  order: () => void
  openVehicle: (id: string) => void
}) {
  const { t, number, money, lang } = useText()
  const [selected, select] = useState('front')
  const [editing, edit] = useState(false)
  const [busy, lock] = useState(false)
  const info = regions.find((r) => r.id === selected)!
  const { orders, open, fleet, inspections, total, pending } = summarize(journal, trucks, truck.origin)
  const cover = journal.covers[truck.id]
  const coords = cover?.pins ?? {}
  const [draft, set] = useState<Record<string, Position>>({})
  const events = [...orders, ...inspections]
    .filter((e) => belongs(truck, e))
    .sort((a, b) => b.created.localeCompare(a.created))
  const critical = fleet.filter((t) =>
    pending.some((i) => belongs(t, i) && i.items.some((f) => f.grade === 'critical')),
  )
  type Detail = 'active' | 'alerts' | 'spent'
  const [detail, showDetail] = useState<Detail>()
  const metrics = [
    [TruckIcon, 'vehicles', fleet.length],
    [Wrench, 'active', open.length],
    [ClipboardCheck, 'alerts', pending.length],
    [Wallet, 'spent', money(total)],
  ] as const
  const details = fleet
    .map((vehicle) => {
      const ordersForVehicle = orders.filter((o) => belongs(vehicle, o) && o.closed)
      const count =
        detail === 'alerts'
          ? pending.filter((i) => belongs(vehicle, i)).length
          : detail === 'spent'
            ? ordersForVehicle.length
            : open.filter((o) => belongs(vehicle, o)).length
      const amount = ordersForVehicle.reduce((sum, o) => sum + subtotal(o), 0)
      return { vehicle, count, amount }
    })
    .filter((row) => row.count)
  async function addCover(file: File) {
    lock(true)
    try {
      const photo = await compress(file)
      if (await save({ ...journal, covers: { ...journal.covers, [truck.id]: { photo, pins: {} } } })) {
        set({})
        edit(true)
      }
    } catch {
      alert('Use uma foto JPEG, PNG ou WebP de até 15 MB.')
    } finally {
      lock(false)
    }
  }
  return (
    <main className="wrap dashboard">
      <div className="intro">
        <div>
          <small className="kicker">{truck.origin === 'demo' ? t('demo') : t('real')}</small>
          <h1>{t('overview')}</h1>
        </div>
        <div className="inline">
          <button className="secondary" onClick={order}>
            <Plus />
            {t('newOrder')}
          </button>
          <button className="primary" onClick={() => to('check')}>
            <ClipboardCheck />
            {t('newCheck')}
          </button>
        </div>
      </div>
      <section className="metrics">
        {metrics.map(([Icon, name, value]) => (
          <button
            key={name}
            className="panel"
            aria-expanded={name === 'vehicles' ? undefined : detail === name}
            onClick={() =>
              name === 'vehicles' ? to('garage') : showDetail(detail === name ? undefined : name)
            }
          >
            <i>
              <Icon />
            </i>
            <span>
              <small>{t(name)}</small>
              <strong>{value}</strong>
            </span>
          </button>
        ))}
      </section>
      {detail && (
        <section className="panel activity breakdown">
          <div className="spread">
            <h2>{t(detail)}</h2>
            <button className="textbtn" onClick={() => showDetail(undefined)}>
              {t('close')}
            </button>
          </div>
          {!details.length && <p>{t('emptyGroup')}</p>}
          {details.map(({ vehicle: v, count, amount }) => (
            <button key={v.id} onClick={() => openVehicle(v.id)}>
              <b>
                {v.model} {v.origin === 'fleet' && v.tag}
              </b>
              <span>
                {detail === 'spent' ? money(amount) : number(count)} <ChevronRight />
              </span>
            </button>
          ))}
        </section>
      )}
      {critical.length > 0 && (
        <p className="caution">
          <ShieldAlert />
          Irregularidade crítica em{' '}
          {critical
            .map((v) => [v.model, v.origin === 'fleet' && v.tag].filter(Boolean).join(' · '))
            .join(', ')}
          . Interrompa o uso e acione assistência.
        </p>
      )}
      <div className="dashGrid">
        <section className="panel vehicleMap">
          <div className="mapTitle spread">
            <div>
              <small>{!cover && truck.modelId !== 'iveco.s-way' ? t('exampleMap') : t('map')}</small>
              <h2>{truck.model}</h2>
            </div>
            <label className="upload" title="Foto do veículo">
              <Camera />
              <span>{busy ? 'Aguarde' : 'Alterar foto'}</span>
              <input
                aria-label="Foto do veículo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={busy}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void addCover(f)
                  e.target.value = ''
                }}
              />
            </label>
          </div>
          <div
            className={'vehicleImage ' + (editing ? 'mapping' : '')}
            onClick={(e) => {
              if (!editing) return
              const b = e.currentTarget.getBoundingClientRect()
              const clamp = (n: number) => Math.min(94, Math.max(6, n * 100))
              set({
                ...draft,
                [selected]: {
                  x: clamp((e.clientX - b.left) / b.width),
                  y: clamp((e.clientY - b.top) / b.height),
                },
              })
            }}
          >
            {cover ? (
              <Photo image={cover.photo} alt={truck.model} />
            ) : (
              <img src={asset('/iveco.png')} alt="Ilustração de referência do Iveco S-Way" />
            )}
            {regions.map((r) => {
              const pos = cover ? (editing ? draft : coords)[r.id] : r
              return (
                pos && (
                  <button
                    key={r.id}
                    style={{ left: pos.x + '%', top: pos.y + '%' }}
                    onClick={(e) => {
                      if (!editing) {
                        e.stopPropagation()
                        select(r.id)
                      }
                    }}
                    aria-label={'Região ' + r.name}
                    aria-pressed={selected === r.id}
                  >
                    <Plus />
                  </button>
                )
              )
            })}
          </div>
          <div className="mapFoot spread">
            <small>{cover ? 'Foto local' : t('guide') + ' · Iveco S-Way'}</small>
            {cover ? (
              <div className="inline">
                <button
                  className="textbtn"
                  onClick={async () => {
                    if (editing) {
                      if (
                        await save({
                          ...journal,
                          covers: { ...journal.covers, [truck.id]: { ...cover, pins: draft } },
                        })
                      )
                        edit(false)
                    } else {
                      set(coords)
                      edit(true)
                    }
                  }}
                >
                  <MapPin />
                  {editing ? 'Salvar pontos' : 'Marcar regiões'}
                </button>
                <button
                  aria-label="Remover foto"
                  onClick={() => {
                    if (confirm('Remover a foto e os pontos personalizados?')) {
                      const covers = { ...journal.covers }
                      delete covers[truck.id]
                      void save({ ...journal, covers })
                      edit(false)
                    }
                  }}
                >
                  <RotateCcw />
                </button>
              </div>
            ) : (
              <small>Regiões didáticas</small>
            )}
          </div>
          {editing && (
            <p>
              Selecione um sistema e toque na foto onde deseja marcar {info.name.toLowerCase()}. Repita
              para as outras regiões e salve os pontos.
            </p>
          )}
        </section>
        <section className="panel systems">
          <h2>{t('systems')}</h2>
          {regions.map((r) => (
            <button key={r.id} aria-pressed={r.id === selected} onClick={() => select(r.id)}>
              <r.icon />
              {r.name}
              <ChevronRight />
            </button>
          ))}
          <div className="regionInfo" aria-live="polite">
            <p>{info.detail}</p>
            {info.part ? (
              <div className="inline">
                <button className="secondary" onClick={() => part(info.part)}>
                  <Box />
                  Ver em 3D
                </button>
                <button className="primary" onClick={() => train(info.fault)}>
                  <FlaskConical />
                  Simular
                </button>
              </div>
            ) : (
              <button className="secondary block" onClick={() => to('check')}>
                {t('newCheck')}
              </button>
            )}
          </div>
        </section>
      </div>
      <section className="panel activity">
        <div className="spread">
          <h2>{t('recent')}</h2>
          <button className="textbtn" onClick={() => to('orders')}>
            {t('orders')}
            <ChevronRight />
          </button>
        </div>
        {!events.length && <p>{t('noEvents')}</p>}
        {events.slice(0, 4).map((e) => (
          <button key={e.id} onClick={() => to('orders')}>
            <b>{'code' in e ? e.code : t('check')}</b>
            <small>
              {new Date(e.created).toLocaleDateString(lang)} · {number(e.km)} km
            </small>
            <span>{'code' in e ? money(subtotal(e)) : e.items.length + ' itens'}</span>
          </button>
        ))}
        <small>
          {meter(journal, truck) > 0 ? number(meter(journal, truck)) + ' km · ' : ''}Indicadores do
          grupo selecionado. Mapas e peças são referências genéricas, sem posição de fábrica confirmada.
        </small>
      </section>
    </main>
  )
}
