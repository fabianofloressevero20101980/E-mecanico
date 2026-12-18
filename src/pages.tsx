import { useState } from 'react'
import {
  Activity,
  ArrowLeft,
  Check,
  ChevronRight,
  ClipboardCheck,
  Download,
  FileText,
  History as Clock,
  Info,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  Share2,
  X,
} from 'lucide-react'
import { asset, assess, catalog, groups, img, routes, routeFor, locate, type Truck } from './catalog'
import { date, id, portable, report, vehicle, type Case } from './store'
import type { Scenario } from './scenarios'
import { Photo } from './platform/media'
import { trialBuild } from './store'
import { belongs, type Journal } from './domain/workshop'
import { identify, models } from './domain/vehicles'
import { Stage } from './Stage'

function PartPreview({ scene, part }: { scene: number; part: number }) {
  const [open, show] = useState(false)
  const [selected, select] = useState(part)
  const [isolated, isolate] = useState(true)
  const [exploded, explode] = useState(true)
  const item = catalog[scene].items[selected]
  return (
    <div className="partPreview">
      <button className="relevant" aria-expanded={open} onClick={() => show(!open)}>
        <img src={img(scene, selected)} alt="" />
        <span>
          <small>{open ? 'Fechar visualização' : 'Ver peça em 3D · Exemplo'}</small>
          <b>{item.name}</b>
        </span>
        <ChevronRight />
      </button>
      {open && (
        <>
          <Stage {...{ scene, selected, select, isolated, isolate, exploded, explode }} />
          <p>{item.description}</p>
        </>
      )}
    </div>
  )
}

export function Garage({
  journal,
  trucks,
  setTrucks,
  truck,
  choose,
  history,
}: {
  journal: Journal
  trucks: Truck[]
  setTrucks: (t: Truck[]) => boolean
  truck: Truck
  choose: (key: string) => void
  history: Case[]
}) {
  const [edit, set] = useState<Truck>()
  const change = (k: keyof Truck, value: string) => edit && set({ ...edit, [k]: value })
  const remove = (v: Truck) => {
    if (
      [...journal.inspections, ...journal.orders].some((e) => belongs(v, e)) ||
      journal.covers[v.id]
    ) {
      alert(
        'Veículo com prontuário ou foto vinculada. Mantenha o cadastro para preservar o acesso aos dados.',
      )
      return
    }
    if (window.confirm('Remover ' + v.model + ' da garagem? O histórico será mantido.')) {
      const left = trucks.filter((t) => t.id !== v.id)
      if (setTrucks(left)) {
        set(undefined)
        if (truck.id === v.id) choose(left[0].id)
      }
    }
  }
  return (
    <main className="wrap sub">
      <div className="intro">
        <h1>Garagem</h1>
        {!edit && (
          <button
            className="primary"
            onClick={() =>
              set({
                id: '',
                origin: trialBuild ? 'demo' : 'fleet',
                make: '',
                modelId: 'custom',
                model: '',
                year: '',
                axle: '',
                tag: '',
                motor: '',
              })
            }
          >
            <Plus />
            Adicionar veículo
          </button>
        )}
      </div>
      {edit ? (
        <form
          className="panel editor"
          onSubmit={(e) => {
            e.preventDefault()
            const saved = {
              ...edit,
              ...identify(edit.model),
              model: edit.model.trim(),
              id: edit.id || id(),
            }
            if (!saved.model) return
            if (
              setTrucks(
                edit.id ? trucks.map((t) => (t.id === edit.id ? saved : t)) : [...trucks, saved],
              )
            )
              choose(saved.id)
          }}
        >
          <div className="spread">
            <h2>{edit.id ? 'Editar veículo' : 'Novo veículo'}</h2>
            <button
              className="iconbtn"
              aria-label="Cancelar"
              type="button"
              onClick={() => set(undefined)}
            >
              <X />
            </button>
          </div>
          <label>
            Perfil
            <select
              value={edit.origin}
              disabled={!!edit.id || trialBuild}
              onChange={(e) => change('origin', e.target.value)}
            >
              <option value="fleet">Frota cadastrada</option>
              <option value="demo">Demonstração</option>
            </select>
          </label>
          <label>
            Modelo de referência
            <select
              value={identify(edit.model).modelId}
              onChange={(e) =>
                change('model', models.find((m) => m.id === e.target.value)?.model ?? '')
              }
            >
              <option value="custom">Outra marca ou modelo</option>
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.model}
                </option>
              ))}
            </select>
          </label>
          <label>
            Marca e modelo
            <input
              placeholder="Ex. Mercedes-Benz Actros 2651"
              required
              pattern=".*\S.*"
              maxLength={54}
              value={edit.model}
              onChange={(e) => change('model', e.target.value)}
            />
          </label>
          <div className="pair">
            <label>
              Ano-modelo
              <input
                type="number"
                min="1950"
                max={new Date().getFullYear() + 2}
                placeholder="Opcional"
                value={edit.year}
                onChange={(e) => change('year', e.target.value)}
              />
            </label>
            <label>
              Tração
              <select value={edit.axle} onChange={(e) => change('axle', e.target.value)}>
                <option value="">Não informada</option>
                {[
                  '4x2',
                  '4x4',
                  '6x2',
                  '6x4',
                  '6x6',
                  '8x2',
                  '8x4',
                  '8x6',
                  '8x8',
                  'Outra',
                  'Não sei',
                ].map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </label>
          </div>
          {!edit.id && (
            <label>
              Quilometragem inicial (opcional)
              <input
                type="number"
                min={0}
                max={99999999}
                value={edit.km ?? ''}
                onChange={(e) =>
                  set({ ...edit, km: e.target.value ? Number(e.target.value) : undefined })
                }
              />
            </label>
          )}
          <label>
            Motor (opcional)
            <input
              maxLength={35}
              value={edit.motor}
              placeholder="Versão do motor"
              onChange={(e) => change('motor', e.target.value)}
            />
          </label>
          <label>
            Apelido ou número da frota (opcional)
            <input
              maxLength={32}
              placeholder="Ex. Veículo 27"
              value={edit.tag}
              onChange={(e) => change('tag', e.target.value)}
            />
          </label>
          <p>
            O cadastro organiza seus relatos. O catálogo ilustrativo é compartilhado por todos os
            veículos.
          </p>
          <button className="primary block">
            <Check />
            Salvar e selecionar
          </button>
          {edit.id && trucks.length > 1 && (
            <button className="dangerLink" type="button" onClick={() => remove(edit)}>
              <Trash2 />
              Remover veículo
            </button>
          )}
        </form>
      ) : (
        <>
          <p className="caption">
            Selecione o caminhão para vincular os novos relatos. As ilustrações são genéricas e não
            confirmam compatibilidade.
          </p>
          <div className="trucks">
            {trucks.map((v) => (
              <div key={v.id} className={'panel truckCard' + (truck.id === v.id ? ' active' : '')}>
                <div className="spread">
                  {truck.id === v.id ? (
                    <span className="tag">
                      <Check />
                      Selecionado
                    </span>
                  ) : (
                    <small>Na garagem</small>
                  )}
                  <button aria-label={'Editar ' + v.model} className="iconbtn" onClick={() => set(v)}>
                    <Pencil />
                  </button>
                </div>
                <button className="chooseTruck" onClick={() => choose(v.id)}>
                  <small>{v.origin === 'demo' ? 'Demonstração' : 'Frota cadastrada'}</small>
                  {journal.covers[v.id] ? (
                    <Photo image={journal.covers[v.id].photo} alt={v.model} />
                  ) : (
                    <img
                      src={asset(v.modelId === 'iveco.s-way' ? '/iveco.png' : '/caminhao.png')}
                      alt="Ilustração"
                    />
                  )}
                  <h2>{v.model}</h2>
                  <p>{[v.year, v.axle, v.motor, v.tag].filter(Boolean).join(' · ')}</p>
                  <div className="spread">
                    <small>{history.filter((c) => c.truck.id === v.id).length} no histórico</small>
                    <span className="textbtn">
                      {truck.id === v.id ? 'Ver painel' : 'Selecionar'}
                      <ChevronRight />
                    </span>
                  </div>
                </button>
              </div>
            ))}
          </div>
          <small className="disclaimer">
            <Info />O perfil de demonstração mantém dados separados da frota cadastrada.{' '}
            {portable
              ? 'As alterações duram até recarregar a página.'
              : 'Os registros ficam neste navegador.'}
          </small>
        </>
      )}
    </main>
  )
}

export function Diagnosis({
  truck,
  initial,
  simulation,
  save,
  cancel,
}: {
  truck: Truck
  initial: string
  simulation?: Scenario
  save: (c: Case) => void
  cancel: () => void
}) {
  const [step, advance] = useState(simulation ? (routeFor(initial)!.critical ? 3 : 2) : 0),
    [symptom, setSymptom] = useState(initial)
  const [choice, answer] = useState('unknown'),
    [note, setNote] = useState('')
  const route = routeFor(symptom)
  const result = assess(symptom, choice)
  const link = locate(result.partId)
  const hypothesis = !result.risk && simulation?.possible[choice]
  const text = hypothesis || result.text
  const response =
    route?.choices.find((c) => c.id === choice)?.label ??
    (route && !route.critical ? 'Não sei informar' : '')
  const hazard = 'Sinal de risco ou alerta desconhecido'
  function next(s: string) {
    setSymptom(s)
    answer('unknown')
    advance(!routeFor(s) || routeFor(s)?.critical ? 3 : 2)
    window.scrollTo(0, 0)
  }
  function previous() {
    if (simulation) {
      if (step === 2 || routeFor(initial)!.critical || symptom === hazard) cancel()
      else advance(2)
      return
    }
    if (step === 0) {
      cancel()
      return
    }
    if (step === 3 && symptom === hazard) advance(0)
    else if ((step === 3 && route?.critical) || step === 2) advance(1)
    else advance(step - 1)
  }
  function respond(n: string) {
    answer(n)
    advance(3)
    window.scrollTo(0, 0)
  }
  return (
    <main className="wrap sub checkup">
      <div className="intro">
        <h1>{simulation ? 'Simulação' : 'Diagnóstico guiado'}</h1>
        <button className="textbtn" onClick={previous}>
          <ArrowLeft />
          Voltar
        </button>
      </div>
      <div className="diagnostic panel">
        <aside className="banner">
          <span>
            <Activity />
            Eixo 3D
          </span>
          <div>
            <h2>{truck.model}</h2>
            <p>{[truck.tag, truck.year, truck.axle].filter(Boolean).join(' · ')}</p>
          </div>
        </aside>
        <section className="questions">
          {simulation ? (
            <div className="simulationStory">
              <small>CASO FICTÍCIO</small>
              <h3>{simulation.symptom}</h3>
              {(step === 2 || result.risk) && <p>{simulation.story}</p>}
            </div>
          ) : (
            <div className="progress">
              {['Segurança', 'Sintoma', 'Contexto', 'Resumo'].map((m, i) => (
                <span key={m} className={i <= step ? 'reached' : ''}>
                  {m}
                </span>
              ))}
            </div>
          )}
          {step === 0 && (
            <>
              <h2>Você está em um local seguro?</h2>
              <p>
                Continue apenas com o veículo parado em segurança. Use o que já observou, sem realizar
                novos testes.
              </p>
              <p className="caution">
                <ShieldAlert />
                Perda de freio ou direção, alerta crítico de óleo ou temperatura, fumaça intensa, fogo
                ou aviso desconhecido exigem assistência.
              </p>
              <button className="primary block" onClick={() => (initial ? next(initial) : advance(1))}>
                <Check />
                Estou parado, sem sinal de risco
              </button>
              <button className="dangerLink" onClick={() => next(hazard)}>
                Há risco ou estou em dúvida
              </button>
            </>
          )}
          {step === 1 && (
            <>
              <h2>Qual foi o sintoma?</h2>
              {groups.map((g) => (
                <div className="related" key={g}>
                  <h3>{g}</h3>
                  {routes
                    .filter((r) => r.group === g)
                    .map((r) => r.name)
                    .map((n) => (
                      <button key={n} onClick={() => next(n)}>
                        {n}
                        <ChevronRight />
                      </button>
                    ))}
                </div>
              ))}
            </>
          )}
          {step === 2 && (
            <>
              {!simulation && <small className="tag">{symptom}</small>}
              <h2>{route!.question}</h2>
              <p>
                {simulation
                  ? 'Escolha uma resposta para ver como a orientação muda.'
                  : 'Escolha a opção que melhor descreve o ocorrido.'}
              </p>
              {[...route!.choices, { id: 'unknown', label: 'Não sei informar' }].map(
                ({ id, label }) => (
                  <button className="option" key={id} onClick={() => respond(id)}>
                    {label}
                    <ChevronRight />
                  </button>
                ),
              )}
            </>
          )}
          {step === 3 && (
            <>
              <div className={'assessment' + (result.risk ? ' warning' : '')}>
                <small>
                  {result.risk
                    ? 'Interrompa a triagem'
                    : simulation
                      ? 'Resultado da simulação'
                      : 'Relato para a oficina'}
                </small>
                <h2>
                  {result.risk ? 'Acione assistência' : simulation ? 'O que investigar' : symptom}
                </h2>
                <p>{text}</p>
              </div>
              {!result.risk && (
                <p>{response}. Esta triagem não determina a causa nem autoriza a circulação.</p>
              )}
              {link.scene >= 0 &&
                (simulation ? (
                  <PartPreview scene={link.scene} part={link.part} />
                ) : (
                  <div className="relevant">
                    <img src={img(link.scene, link.part)} alt="" />
                    <div>
                      <small>Exemplo visual no catálogo</small>
                      <b>{catalog[link.scene].items[link.part].name}</b>
                    </div>
                  </div>
                ))}
              {!result.risk && !simulation && (
                <label>
                  Observações para a oficina (opcional)
                  <textarea
                    placeholder="Anote a mensagem do painel, o código ou o que você percebeu."
                    maxLength={1200}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                  />
                </label>
              )}
              <button
                className="primary block"
                onClick={() =>
                  save({
                    id: id(),
                    date: new Date().toISOString(),
                    truck,
                    symptom,
                    symptomId: route?.id ?? 'hazard',
                    choiceId: choice,
                    answer: response,
                    note: result.risk ? '' : note.trim(),
                    ...result,
                    text,
                    guided: !!simulation,
                    simulated: !!simulation || truck.origin === 'demo',
                  })
                }
              >
                <ClipboardCheck />
                {simulation ? 'Salvar simulação' : 'Salvar no histórico'}
              </button>
            </>
          )}
          {(step === 1 || step === 2 || (step === 3 && !result.risk)) && (
            <button className="dangerLink" onClick={() => next(hazard)}>
              <ShieldAlert />
              Percebi um sinal de risco
            </button>
          )}
        </section>
      </div>
    </main>
  )
}
export function Records({
  history,
  current,
  saveHistory,
  focus,
  diagnose,
  nextCase,
  view,
}: {
  history: Case[]
  current: string
  saveHistory: (a: Case[]) => boolean
  focus: (s: string) => void
  diagnose: () => void
  nextCase?: (symptom: string) => void
  view: (scene: number, part: number) => void
}) {
  const c = history.find((h) => h.id === current)
  const link = locate(c?.partId)
  const [sim, simMode] = useState(Boolean(c?.simulated ?? history[0]?.simulated))
  const [filter, choose] = useState('')
  const [outcome, set] = useState('')
  const [editing, edit] = useState(false)
  const visible = history.filter((h) => !!h.simulated === sim && (!filter || h.truck.id === filter))
  const trucks = [
    ...new Map(history.filter((h) => !!h.simulated === sim).map((r) => [r.truck.id, r.truck])).values(),
  ]
  function save(outcome: string) {
    if (saveHistory(history.map((v) => (v.id === current ? { ...v, outcome } : v)))) {
      edit(false)
      set('')
    }
  }
  if (c)
    return (
      <main className="wrap sub">
        <div className="intro">
          <h1>{c.simulated ? 'Relato simulado' : 'Relato para a oficina'}</h1>
          <button
            className="textbtn"
            onClick={() => {
              focus('')
              edit(false)
              set('')
            }}
          >
            <ArrowLeft />
            Histórico
          </button>
        </div>
        <section className="panel editor record">
          <div className="spread">
            <small>{date(c.date)}</small>
            <span className="tag">{c.outcome ? 'Encerrado' : 'Em aberto'}</span>
          </div>
          <h2>{c.symptom}</h2>
          <p>{vehicle(c.truck)}</p>
          {c.answer && <h3>{c.answer}</h3>}
          {c.note && <p className="verbatim">{c.note}</p>}
          <div className={'assessment' + (c.risk ? ' warning' : '')}>
            <b>{c.risk ? 'Alerta de segurança' : 'Ponto a investigar'}</b>
            <p>{c.text}</p>
          </div>
          {link.scene >= 0 && (
            <button className="relevant" onClick={() => view(link.scene, link.part)}>
              <img src={img(link.scene, link.part)} alt="" />
              <div>
                <small>Explorar em 3D · Exemplo</small>
                <b>{catalog[link.scene].items[link.part].name}</b>
              </div>
              <ChevronRight />
            </button>
          )}
          {c.guided && nextCase && (
            <button className="primary block" onClick={() => nextCase(c.symptomId)}>
              <Activity />
              Testar outro caso
            </button>
          )}
          {c.outcome && (
            <>
              <h3>Desfecho informado</h3>
              <p className="verbatim">{c.outcome}</p>
            </>
          )}
          <div className="buttonRow">
            <a
              className="secondary"
              download={c.simulated ? 'Eixo-3D-simulacao.txt' : 'Eixo-3D-relato.txt'}
              href={'data:text/plain;charset=utf-8,' + encodeURIComponent(report(c))}
            >
              <Download />
              Baixar relato
            </a>
            {typeof navigator.share === 'function' && (
              <button
                className="secondary"
                onClick={() =>
                  navigator.share({ title: 'Eixo 3D', text: report(c) }).catch((e) => {
                    if (e.name !== 'AbortError')
                      alert('O compartilhamento não está disponível. Use Baixar relato.')
                  })
                }
              >
                <Share2 />
                Compartilhar
              </button>
            )}
            {!editing && (
              <button
                className="primary"
                onClick={() => {
                  if (c.outcome) save('')
                  else edit(true)
                }}
              >
                {c.outcome ? 'Reabrir' : 'Registrar desfecho'}
              </button>
            )}
          </div>
          {editing && (
            <>
              <label>
                Resultado informado pela oficina
                <textarea
                  maxLength={1500}
                  placeholder="Evidência, correção realizada e resultado da verificação"
                  value={outcome}
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              <button
                className="primary block"
                disabled={!outcome.trim()}
                onClick={() => save(outcome.trim())}
              >
                Salvar e encerrar
              </button>
            </>
          )}
          <small className="disclaimer">
            <Info />O relato organiza informações e não substitui laudo ou liberação profissional.
          </small>
          <button
            className="dangerLink"
            onClick={() => {
              if (
                confirm('Excluir este relato do aparelho?') &&
                saveHistory(history.filter((v) => v.id !== c.id))
              ) {
                focus('')
                edit(false)
                set('')
              }
            }}
          >
            <Trash2 />
            Excluir relato
          </button>
        </section>
      </main>
    )
  return (
    <main className="wrap sub">
      <div className="intro">
        <h1>Histórico</h1>
        {history.length > 0 && (
          <button className="primary" onClick={diagnose}>
            <Plus />
            Novo relato
          </button>
        )}
      </div>
      {!history.length ? (
        <section className="panel empty">
          <Clock />
          <h2>Seu histórico começa aqui</h2>
          <p>
            {portable
              ? 'Os relatos ficam nesta aba até você fechar ou recarregar o arquivo.'
              : 'Seus relatos e os desfechos informados pela oficina ficarão salvos neste navegador.'}
          </p>
          <button className="primary" onClick={diagnose}>
            <Activity />
            Iniciar diagnóstico
          </button>
        </section>
      ) : (
        <>
          <div className="buttonRow">
            <button
              aria-pressed={!sim}
              className={sim ? 'secondary' : 'primary'}
              onClick={() => {
                simMode(false)
                choose('')
              }}
            >
              Frota cadastrada
            </button>
            <button
              aria-pressed={sim}
              className={sim ? 'primary' : 'secondary'}
              onClick={() => {
                simMode(true)
                choose('')
              }}
            >
              Simulações
            </button>
          </div>
          {!visible.length && <p>Nenhum relato neste grupo.</p>}
          <select
            className="filter"
            aria-label="Filtrar por veículo"
            value={filter}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Todos os veículos</option>
            {trucks.map((t) => (
              <option key={t.id} value={t.id}>
                {t.model} · {t.tag || t.year}
              </option>
            ))}
          </select>
          <div className="records panel">
            {visible.map((r) => (
              <button
                key={r.id}
                onClick={() => {
                  focus(r.id)
                  edit(false)
                  set('')
                }}
              >
                {r.risk ? <ShieldAlert color="#b8521b" /> : <FileText />}
                <div>
                  <small>
                    {r.simulated && 'Simulação · '}
                    {date(r.date)} · {r.truck.model}
                  </small>
                  <h3>{r.symptom}</h3>
                </div>
                <span className="tag">{r.outcome ? 'Encerrado' : 'Em aberto'}</span>
                <ChevronRight />
              </button>
            ))}
          </div>
        </>
      )}
    </main>
  )
}
