import { useState } from 'react'
import { Check, Plus, Trash2, ClipboardCheck, ShieldAlert, Wrench, X, Download } from 'lucide-react'
import {
  belongs,
  inspectionPoints,
  validate,
  classify,
  grades,
  cents,
  meter,
  severe,
  subtotal,
  issue,
  type Grade,
  type Point,
  type Finding,
  type Journal,
  type Inspection,
  type Order,
} from '../domain/workshop'
import type { Truck } from '../catalog'
import { riskMessage } from '../domain/safety'
import type { Save } from '../platform/journal'
import { Photos } from '../platform/media'
import { id } from '../store'
import { useText } from '../ui/locale'
type Props = { journal: Journal; truck: Truck; save: Save; busy: boolean }
const newItem = (p: Point): Finding => ({ ...p, grade: 'pending', note: '' })
const stamp = () => new Date().toISOString()
const prefix = (t: Truck) =>
  (t.origin === 'demo' ? 'Demonstração' : 'Frota cadastrada') + ' · ' + t.model
const entry = (truck: Truck, km: string, photos: Blob[]) => ({
  id: id(),
  vehicleId: truck.id,
  origin: truck.origin,
  created: stamp(),
  km: Number(km),
  photos,
})
function Meter({
  minimum,
  value,
  change,
}: {
  minimum: number
  value: string
  change: (v: string) => void
}) {
  return (
    <label>
      Quilometragem (km)
      <input
        aria-label="Quilometragem (km)"
        type="number"
        inputMode="numeric"
        min={minimum}
        max={99999999}
        value={value}
        required
        placeholder={'Última leitura registrada · ' + minimum + ' km'}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  )
}
export function InspectionForm({
  journal,
  truck,
  save,
  busy,
  done,
}: Props & { done: (i: Inspection) => void }) {
  const minimum = meter(journal, truck)
  const [km, setKm] = useState(minimum ? String(minimum) : '')
  const [items, set] = useState((journal.templates[truck.id] ?? inspectionPoints).map(newItem))
  const [processing, processingPhotos] = useState(false)
  const [photos, change] = useState<Blob[]>([])
  const [extra, name] = useState('')
  const [error, warn] = useState('')
  const [custom, edit] = useState(false)
  const [message, notify] = useState('')
  const points: Point[] = items.map(({ id, name, detail, critical }) => ({
    id,
    name,
    detail,
    critical,
  }))
  const update = (item: Finding, patch: Partial<Finding>) =>
    set(items.map((i) => (i.id === item.id ? { ...i, ...patch } : i)))
  const risk = items.some((i) => i.grade === 'critical')
  const n = items.filter((i) => i.grade !== 'pending').length
  function add() {
    if (!extra.trim()) return
    set([...items, newItem({ id: id(), name: extra.trim(), detail: 'Item personalizado' })])
    name('')
    notify('')
  }
  return (
    <main className="wrap sub">
      <div className="intro">
        <div>
          <small className="kicker">{prefix(truck)}</small>
          <h1>Checklist de inspeção</h1>
        </div>
        <button className="secondary" onClick={() => edit(!custom)}>
          {custom ? 'Voltar à inspeção' : 'Personalizar'}
        </button>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (processing || busy) return
          if (custom) {
            add()
            return
          }
          try {
            const record: Inspection = { ...entry(truck, km, photos), items }
            validate(journal, truck, record)
            if (
              await save({
                ...journal,
                inspections: [record, ...journal.inspections],
                templates: { ...journal.templates, [truck.id]: points },
              })
            )
              done(record)
          } catch (e) {
            warn((e as Error).message)
          }
        }}
      >
        <div className="workGrid">
          <div>
            {custom && (
              <section className="panel pad">
                <h2>Modelo deste veículo</h2>
                <p>
                  Itens de segurança são fixos. Salvar o modelo mantém os nomes e limpa as respostas na
                  próxima inspeção.
                </p>
                <label>
                  Novo item
                  <input maxLength={90} value={extra} onChange={(e) => name(e.target.value)} />
                </label>
                <div className="buttonRow">
                  <button type="button" className="secondary" disabled={!extra.trim()} onClick={add}>
                    <Plus />
                    Incluir item
                  </button>
                  {inspectionPoints.some((p) => !items.some((i) => i.id === p.id)) && (
                    <button
                      className="secondary"
                      type="button"
                      onClick={() => {
                        set([
                          ...items,
                          ...inspectionPoints
                            .filter((p) => !items.some((i) => i.id === p.id))
                            .map(newItem),
                        ])
                        notify('')
                      }}
                    >
                      Restaurar itens padrão
                    </button>
                  )}
                  <button
                    type="button"
                    className="primary"
                    disabled={busy || !!extra.trim()}
                    onClick={async () => {
                      if (
                        await save({
                          ...journal,
                          templates: { ...journal.templates, [truck.id]: points },
                        })
                      ) {
                        notify('Modelo salvo')
                        edit(false)
                      }
                    }}
                  >
                    Salvar modelo
                  </button>
                </div>
              </section>
            )}
            {items.map((i) => (
              <section className="panel pad finding" key={i.id}>
                <div className="spread">
                  <h3>{i.name}</h3>
                  {custom ? (
                    i.critical ? (
                      <ShieldAlert />
                    ) : (
                      <button
                        type="button"
                        aria-label={'Remover ' + i.name}
                        onClick={() => set(items.filter((a) => a.id !== i.id))}
                      >
                        <Trash2 />
                      </button>
                    )
                  ) : (
                    <select
                      aria-label={i.name}
                      value={i.grade}
                      onChange={(e) => update(i, { grade: classify(i, e.target.value as Grade) })}
                    >
                      {Object.entries(grades)
                        .filter(([g]) => !i.critical || !['minor', 'major'].includes(g))
                        .map(([g, v]) => (
                          <option key={g} value={g}>
                            {v}
                          </option>
                        ))}
                    </select>
                  )}
                </div>
                <p>{i.detail}</p>
                {!custom && issue(i) && (
                  <label>
                    Irregularidade em {i.name}
                    <input
                      required
                      maxLength={500}
                      value={i.note}
                      onChange={(e) => update(i, { note: e.target.value })}
                    />
                  </label>
                )}
                {i.grade === 'critical' && (
                  <p className="caution">
                    <ShieldAlert />
                    {riskMessage}
                  </p>
                )}
              </section>
            ))}
          </div>
          <section className="panel pad summary">
            <h2>
              {n} de {items.length} avaliados
            </h2>
            <progress value={n} max={items.length} />
            <p>
              Registre somente observações já feitas com o veículo parado em local seguro. Em dúvida,
              interrompa e acione assistência.
            </p>
            {risk && (
              <p className="caution">
                <ShieldAlert />
                Irregularidade crítica. Não opere o veículo.
              </p>
            )}
            <Meter minimum={minimum} value={km} change={setKm} />
            <Photos files={photos} change={change} onProcessing={processingPhotos} />
            {message && <p role="status">{message}</p>}
            {error && (
              <p role="alert" className="caution">
                {error}
              </p>
            )}
            <button type="submit" className="primary block" disabled={custom || busy || processing}>
              <ClipboardCheck />
              Salvar inspeção
            </button>
            <small>Este registro não autoriza circulação.</small>
          </section>
        </div>
      </form>
    </main>
  )
}
type Draft = { id: string; part: string; quantity: string; unit: string }
function OrderForm({
  journal,
  truck,
  save,
  busy,
  inspection,
  order,
  close,
}: Props & { inspection?: Inspection; order?: Order; close: () => void }) {
  const minimum = order?.km ?? meter(journal, truck)
  const [km, setKm] = useState(order ? String(order.km) : minimum ? String(minimum) : '')
  const [code, number] = useState(order?.code ?? 'OS-' + id().slice(0, 7).toUpperCase())
  const [service, describe] = useState(
    order?.service ??
      inspection?.items
        .filter(issue)
        .map((i) => i.name + ' · ' + i.note)
        .join('\n') ??
      '',
  )
  const [processing, processingPhotos] = useState(false)
  const [photos, change] = useState<Blob[]>(order?.photos ?? [])
  const [labor, cost] = useState(String((order?.labor ?? 0) / 100))
  const [parts, lines] = useState<Draft[]>(
    order?.parts.map((p) => ({
      id: id(),
      part: p.part,
      quantity: String(p.quantity),
      unit: String(p.unit / 100),
    })) ?? [],
  )
  const [error, warn] = useState('')
  const [finish, complete] = useState(false)
  const [outcome, set] = useState('')
  const { money } = useText()
  function update(d: Draft, patch: Partial<Draft>) {
    lines(parts.map((l) => (l.id === d.id ? { ...l, ...patch } : l)))
  }
  function billing() {
    return {
      labor: cents(labor),
      parts: parts.map((p) => ({
        part: p.part.trim(),
        quantity: Number(p.quantity),
        unit: cents(p.unit),
      })),
    }
  }
  let total = 'Confira os valores'
  try {
    total = money(subtotal(billing()))
  } catch {}
  return (
    <form
      className="panel pad orderEditor"
      onSubmit={async (e) => {
        e.preventDefault()
        if (processing || busy) return
        try {
          const record: Order = {
            ...entry(truck, km, photos),
            ...billing(),
            code: code.trim(),
            service: service.trim(),
            inspectionId: inspection?.id ?? order?.inspectionId,
            ...(finish ? { outcome: outcome.trim(), closed: stamp() } : {}),
            ...(order ? { id: order.id, created: order.created } : {}),
          }
          validate(journal, truck, record)
          if (
            await save({
              ...journal,
              orders: [record, ...journal.orders.filter((o) => o.id !== record.id)],
            })
          )
            close()
        } catch (e) {
          warn((e as Error).message)
        }
      }}
    >
      <div className="spread">
        <h2>{order ? 'Editar ordem' : 'Nova ordem de serviço'}</h2>
        <button aria-label="Cancelar" type="button" onClick={close}>
          <X />
        </button>
      </div>
      {inspection && (
        <p>
          Vinculada ao checklist de {new Date(inspection.created).toLocaleDateString('pt-BR')} ·{' '}
          {inspection.km} km
        </p>
      )}
      {inspection && severe(inspection) && (
        <p className="caution">
          <ShieldAlert />
          {riskMessage}
        </p>
      )}
      <div className="pair">
        <label>
          Número da OS
          <input required value={code} maxLength={48} onChange={(e) => number(e.target.value)} />
        </label>
        <Meter minimum={minimum} value={km} change={setKm} />
      </div>
      <label>
        Serviços
        <textarea
          value={service}
          maxLength={4000}
          required
          onChange={(e) => describe(e.target.value)}
        />
      </label>
      <label>
        Mão de obra (R$)
        <input required inputMode="decimal" value={labor} onChange={(e) => cost(e.target.value)} />
      </label>
      <div className="spread orderParts">
        <h3>Peças e materiais</h3>
        <button
          type="button"
          className="textbtn"
          onClick={() => lines([...parts, { part: '', id: id(), unit: '0', quantity: '1' }])}
        >
          <Plus />
          Adicionar peça
        </button>
      </div>
      {parts.map((d) => (
        <div key={d.id} className="partLine">
          <label>
            Peça
            <input
              value={d.part}
              required
              maxLength={128}
              onChange={(e) => update(d, { part: e.target.value })}
            />
          </label>
          <label>
            Qtd.
            <input
              value={d.quantity}
              required
              type="number"
              min="1"
              max="99999"
              onChange={(e) => update(d, { quantity: e.target.value })}
            />
          </label>
          <label>
            Unitário (R$)
            <input
              value={d.unit}
              required
              inputMode="decimal"
              onChange={(e) => update(d, { unit: e.target.value })}
            />
          </label>
          <button
            aria-label="Remover peça"
            type="button"
            onClick={() => lines(parts.filter((l) => l.id !== d.id))}
          >
            <Trash2 />
          </button>
        </div>
      ))}
      <Photos files={photos} change={change} onProcessing={processingPhotos} />
      <div className="spread">
        <h3>Total da OS</h3>
        <strong>{total}</strong>
      </div>
      <label className="finish">
        <input type="checkbox" checked={finish} onChange={(e) => complete(e.target.checked)} />
        Encerrar com desfecho
      </label>
      {finish && (
        <label>
          Serviço executado e evidências
          <textarea value={outcome} onChange={(e) => set(e.target.value)} required maxLength={2000} />
        </label>
      )}
      <p>Encerrar a ordem registra o serviço. A circulação depende de avaliação profissional.</p>
      {error && (
        <p role="alert" className="caution">
          {error}
        </p>
      )}
      <button className="primary block" disabled={busy || processing}>
        <Check />
        {finish ? 'Salvar e encerrar OS' : 'Salvar OS'}
      </button>
    </form>
  )
}
export function Workshop(props: Props & { initial?: string; check: () => void }) {
  const { truck, journal, check } = props
  const [editing, edit] = useState(props.initial ?? '')
  const { money, number, lang } = useText()
  const orders = journal.orders.filter((o) => belongs(truck, o))
  const inspections = journal.inspections.filter((o) => belongs(truck, o))
  const order = orders.find((o) => o.id === editing)
  const inspection = inspections.find((i) => i.id === (order?.inspectionId ?? editing))
  const events = [...orders, ...inspections].sort((a, b) => b.created.localeCompare(a.created))
  function begin(id: string) {
    edit(id)
    window.scrollTo(0, 0)
  }
  function exportOS(o: Order) {
    const lines = [
      prefix(truck),
      o.code,
      new Date(o.created).toLocaleString(lang),
      number(o.km) + ' km',
      o.service,
      ...o.parts.map((p) => p.part + ' × ' + p.quantity + ' · ' + money(p.unit)),
      'Mão de obra ' + money(o.labor),
      'Total ' + money(subtotal(o)),
      o.outcome ?? 'Em aberto',
      'Registro local sem liberação de circulação.',
    ]
    return 'data:text/plain;charset=utf-8,' + encodeURIComponent(lines.join('\n'))
  }
  return (
    <main className="wrap sub">
      <div className="intro">
        <div>
          <small className="kicker">{prefix(truck)}</small>
          <h1>Prontuário</h1>
        </div>
        {!editing && (
          <button className="primary" onClick={() => begin('new')}>
            <Plus />
            Abrir OS
          </button>
        )}
      </div>
      {editing ? (
        <OrderForm
          key={editing}
          {...props}
          inspection={inspection}
          order={order}
          close={() => begin('')}
        />
      ) : (
        <>
          <section className="panel pad balance">
            <div>
              <small>Último registro</small>
              <h2>
                {events.length || truck.km != null
                  ? number(meter(journal, truck)) + ' km'
                  : 'Sem leitura'}
              </h2>
            </div>
            <div>
              <small>OS abertas</small>
              <h2>{orders.filter((o) => !o.closed).length}</h2>
            </div>
            <div>
              <small>Custo realizado</small>
              <h2>{money(orders.filter((o) => o.closed).reduce((a, o) => a + subtotal(o), 0))}</h2>
            </div>
            <button className="secondary" onClick={check}>
              <ClipboardCheck />
              Novo checklist
            </button>
          </section>
          {!events.length && (
            <section className="panel empty">
              <Wrench />
              <h2>Comece o prontuário</h2>
              <p>Abra uma ordem de serviço ou registre uma inspeção para este veículo.</p>
            </section>
          )}
          {events.map((e) => {
            const linked = orders.find((o) => o.inspectionId === e.id)
            return (
              <details className="panel pad event" key={e.id}>
                <summary>
                  <b>{'code' in e ? e.code : 'Checklist'}</b>
                  <small>
                    {new Date(e.created).toLocaleString(lang)} · {number(e.km)} km
                  </small>
                  <span className={'tag ' + (!('code' in e) && severe(e) ? 'urgent' : '')}>
                    {'code' in e
                      ? (e.closed ? 'Encerrada' : 'Em aberto') + ' · ' + money(subtotal(e))
                      : e.items.filter(issue).length + ' irregularidades'}
                  </span>
                </summary>
                {'code' in e ? (
                  <>
                    <p className="verbatim">{e.service}</p>
                    {e.parts.map((l, i) => (
                      <p key={i}>
                        {l.part} · {l.quantity} × {money(l.unit)}
                      </p>
                    ))}
                    <p>Mão de obra · {money(e.labor)}</p>
                    {e.inspectionId && (
                      <small>
                        Origem · checklist de{' '}
                        {new Date(
                          inspections.find((i) => i.id === e.inspectionId)!.created,
                        ).toLocaleString(lang)}
                      </small>
                    )}
                    {e.closed ? (
                      <p className="verbatim">
                        Encerrada em {new Date(e.closed).toLocaleString(lang)} · {e.outcome}
                      </p>
                    ) : (
                      <button className="primary" onClick={() => begin(e.id)}>
                        Editar ou encerrar
                      </button>
                    )}
                    <a className="secondary" href={exportOS(e)} download="Eixo-OS.txt">
                      <Download />
                      Baixar OS
                    </a>
                  </>
                ) : (
                  <>
                    {severe(e) && (
                      <p className="caution">
                        <ShieldAlert />
                        {riskMessage}
                      </p>
                    )}
                    {e.items.map((f) => (
                      <p key={f.id}>
                        <strong>
                          {f.name} · {grades[f.grade]}
                        </strong>{' '}
                        {f.note}
                      </p>
                    ))}
                    {linked ? (
                      <p>Vínculo · {linked.code}</p>
                    ) : (
                      <button className="secondary" onClick={() => begin(e.id)}>
                        Gerar OS do checklist
                      </button>
                    )}
                  </>
                )}
                <Photos files={e.photos} />
              </details>
            )
          })}
        </>
      )}
    </main>
  )
}
