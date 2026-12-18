import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  Layers,
  Scan,
  Search,
  ShieldAlert,
  WifiOff,
  X,
} from 'lucide-react'
import { locate, basic, catalog, examples, img, symptoms, routes } from './catalog'
import { portable, trialBuild, useLocal, type Case, type Page } from './store'
import { migrate } from './domain/migration'
import { Trial } from './Trial'
import { scenarios, type Scenario } from './scenarios'
import { Stage } from './Stage'
import { Diagnosis, Garage, Records } from './pages'
import { Shell } from './ui/Shell'
import { Locale, type Language } from './ui/locale'
import { Dashboard } from './fleet/Dashboard'
import { Workshop, InspectionForm } from './fleet/Workshop'
import { Bench } from './simulation/Bench'
import { faults, type Fault } from './simulation/engine'
import { ImportModel } from './models/ImportModel'
import { useJournal } from './platform/journal'
import './styles.css'
import './ui/pro.css'

type ModalType = 'search' | 'sets' | 'help' | null
function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <div className="dialogHead">
          <h2>{title}</h2>
          <button className="iconbtn" aria-label="Fechar" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}
function App() {
  const [page, setPage] = useState<Page>('home')
  const [lang, language] = useLocal<Language>('lang', 'pt-BR')
  const [fault, init] = useState<Fault>('restriction')
  const [order, request] = useState<string>()
  const data = useJournal()
  const [scenarioId, chooseScenario] = useState<Scenario['id']>('power')
  const [simulation, simulate] = useState<Scenario>()
  const [modal, setModal] = useState<ModalType>(null)
  const [query, search] = useState('')
  const [trucks, setTrucks] = useLocal('trucks', examples)
  const [vehicleId, setVehicleId] = useLocal('active', examples[0].id)
  const [history, saveHistory] = useLocal<Case[]>('cases', [])
  const [current, focus] = useState('')
  const [initial, setInitial] = useState('')
  const active = trucks.find((t) => t.id === vehicleId) ?? trucks[0]
  const [scene, setScene] = useState(0),
    [selected, select] = useState(-1)
  const [isolated, isolate] = useState(false),
    [exploded, explode] = useState(true)
  const [online, setOnline] = useState(navigator.onLine)
  const shelf = useRef<HTMLDivElement>(null)
  const set = catalog[scene],
    part = set.items[selected]
  const [back, goBack] = useState(false)
  const truck =
    simulation && active.origin === 'fleet'
      ? examples[0]
      : (back && history.find((item) => item.id === current)?.truck) || active
  const [diagKey, setDiagKey] = useState(0)
  const shelfScene = page === 'trial' ? -1 : scene
  function to(p: Page) {
    setPage(p)
    request(undefined)
    setModal(null)
    goBack(false)
    simulate(undefined)
    if (p === 'diagnosis') {
      setInitial('')
      setDiagKey((n) => n + 1)
    }
    if (p === 'records') focus('')
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
  function runScenario(s: Scenario) {
    to('diagnosis')
    setInitial(s.symptom)
    simulate(s)
  }
  function openScene(index: number, id = -1) {
    to('explore')
    setScene(index)
    select(id)
    isolate(false)
    explode(true)
  }
  function diagnose(name = '') {
    if (back && active.id !== truck.id) {
      alert(
        'Este relato pertence a outro veículo. Selecione o caminhão na garagem antes de abrir um novo diagnóstico.',
      )
      return
    }
    to('diagnosis')
    setInitial(name)
  }
  function close() {
    setModal(null)
  }
  function look() {
    search('')
    setModal('search')
  }
  useEffect(() => {
    const on = () => setOnline(navigator.onLine)
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        look()
      }
    }
    window.addEventListener('keydown', key)
    window.addEventListener('online', on)
    window.addEventListener('offline', on)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('online', on)
      window.removeEventListener('offline', on)
    }
  }, [])
  useEffect(() => {
    const el = shelf.current
    const target = el?.children[Math.max(0, shelfScene)] as HTMLElement
    if (el && target) el.scrollLeft = target.offsetLeft - el.offsetLeft
  }, [shelfScene, page])
  const norm = basic(query.trim())
  const found = catalog.flatMap((s, si) => [
    ...(!norm || basic(s.name + ' ' + s.system).includes(norm) ? [{ name: s.name, si, i: -1 }] : []),
    ...(!norm
      ? []
      : s.items.flatMap(({ name, aliases: alt }, i) =>
          basic(name + ' ' + (alt || '')).includes(norm) ? [{ name, si, i }] : [],
        )),
  ])
  const match = norm ? symptoms.filter((s) => basic(s).includes(norm)) : []
  function showOrder(key?: string) {
    to('orders')
    request(key)
  }
  function showPart(id: string) {
    const { scene, part } = locate(id)
    if (scene >= 0) openScene(scene, part)
  }
  const shared = { truck, ...data }
  return (
    <Locale.Provider value={lang}>
      <Shell {...{ page, to, truck, look, language }} help={() => setModal('help')}>
        {portable && (
          <aside className="offline">
            <Info size={16} />
            Cópia local · Histórico temporário
          </aside>
        )}
        {!portable && !online && (
          <aside className="offline">
            <WifiOff size={16} /> Sem conexão · Dados deste aparelho
          </aside>
        )}
        {data.status === 'blocked' && (
          <p className="caution" role="alert">
            Diário indisponível. Confira as permissões de armazenamento e recarregue.
          </p>
        )}
        {data.status === 'ready' && page === 'home' && (
          <Dashboard
            key={truck.id}
            {...shared}
            trucks={trucks}
            to={to}
            part={showPart}
            train={(id) => {
              if (Object.hasOwn(faults, id)) init(id as Fault)
              to('bench')
            }}
            order={() => showOrder('new')}
            openVehicle={(id) => {
              if (setVehicleId(id)) showOrder()
            }}
          />
        )}
        {data.status === 'ready' && page === 'check' && (
          <InspectionForm key={truck.id} {...shared} done={() => showOrder()} />
        )}
        {data.status === 'ready' && page === 'orders' && (
          <Workshop key={truck.id} {...shared} initial={order} check={() => to('check')} />
        )}
        {page === 'bench' && <Bench initial={fault} quick={() => to('trial')} />}
        {page === 'models' && <ImportModel />}
        {(page === 'trial' || page === 'explore') && (
          <main className="wrap">
            {page === 'trial' ? (
              <Trial
                scenarioId={scenarioId}
                change={chooseScenario}
                history={history}
                run={runScenario}
                explore={openScene}
              />
            ) : (
              <>
                {back && (
                  <button
                    className="textbtn"
                    onClick={() => {
                      to('records')
                      focus(current)
                    }}
                  >
                    <ArrowLeft />
                    Voltar ao relato
                  </button>
                )}
                <div className="intro">
                  <div>
                    <button className="eyebrow" onClick={() => setModal('sets')}>
                      Conjuntos <ChevronRight />
                      {set.system}
                    </button>
                    <div className="titleline">
                      <button className="choose" onClick={() => setModal('sets')}>
                        <h1>{set.name}</h1>
                        <ChevronDown />
                      </button>
                      <button className="badge" onClick={() => setModal('help')}>
                        Ilustrativo
                        <Info />
                      </button>
                    </div>
                  </div>
                  <div className="actions">
                    <button className="search" aria-label="Buscar peças e conjuntos" onClick={look}>
                      <Search />
                      <span>Buscar peça ou conjunto</span>
                      <kbd>Ctrl K</kbd>
                    </button>
                    <button className="primary" onClick={() => diagnose()}>
                      <Activity />
                      Iniciar diagnóstico
                    </button>
                  </div>
                </div>
                <div className="explorer">
                  <Stage {...{ scene, selected, select, isolated, isolate, exploded, explode }} />
                  <section className={'panel components' + (part ? ' detail' : '')}>
                    {!part ? (
                      <>
                        <div className="listTitle">
                          <Layers />
                          <h2>Componentes</h2>
                          <span>{set.items.length}</span>
                        </div>
                        <div className="partlist">
                          {set.items.map(({ name, id }, i) => (
                            <button
                              key={id}
                              onClick={() => {
                                select(i)
                                if (window.innerWidth <= 760) window.scrollTo(0, 0)
                              }}
                            >
                              <span className="serial">{i + 1}</span>
                              <img src={img(scene, i)} alt="" />
                              <b>{name}</b>
                              <ChevronRight />
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <button
                          className="return"
                          onClick={() => {
                            select(-1)
                            isolate(false)
                          }}
                        >
                          <ArrowLeft />
                          Todos os componentes
                        </button>
                        <div className="detailBody">
                          <div className="partTitle">
                            <img src={img(scene, selected)} alt="" />
                            <div>
                              <small>Componente {selected + 1} de 8</small>
                              <h2>{part.name}</h2>
                            </div>
                          </div>
                          <p>{part.description}</p>
                          <button className="secondary block" onClick={() => isolate(!isolated)}>
                            <Scan />
                            {isolated ? 'Mostrar conjunto' : 'Isolar peça'}
                          </button>
                          <div className="related">
                            <h3>Sintomas do sistema</h3>
                            {routes
                              .filter((r) => r.group === set.group)
                              .map((r) => r.name)
                              .map((n) => (
                                <button key={n} onClick={() => diagnose(n)}>
                                  {n}
                                  <ChevronRight />
                                </button>
                              ))}
                          </div>
                          <small className="disclaimer">
                            <Info />
                            Geometria ilustrativa. Confira a aplicação no catálogo oficial do veículo.
                          </small>
                        </div>
                      </>
                    )}
                  </section>
                </div>
              </>
            )}
            <section className="shelf">
              <div className="shelfTitle">
                <h2>Conjuntos do veículo</h2>
                <button className="textbtn" onClick={() => setModal('sets')}>
                  Ver todos <ArrowRight />
                </button>
              </div>
              <div ref={shelf} className="track">
                {catalog.map(({ name }, i) => (
                  <button
                    key={name}
                    onClick={() => openScene(i)}
                    className={shelfScene === i ? 'active' : ''}
                  >
                    <img src={img(i)} alt="" />
                    <b>{name}</b>
                    {shelfScene === i && (
                      <i>
                        <Check />
                      </i>
                    )}
                  </button>
                ))}
              </div>
            </section>
          </main>
        )}
        {page === 'garage' && (
          <Garage
            {...{ trucks, setTrucks, truck, history }}
            journal={data.journal}
            choose={(id) => {
              if (setVehicleId(id)) to('home')
            }}
          />
        )}
        {page === 'diagnosis' && (
          <Diagnosis
            key={diagKey}
            initial={initial}
            simulation={simulation}
            truck={truck}
            save={(c) => {
              if (saveHistory([c, ...history])) {
                to('records')
                focus(c.id)
              }
            }}
            cancel={() => to(simulation ? 'trial' : 'explore')}
          />
        )}
        {page === 'records' && (
          <Records
            {...{ history, saveHistory, focus, current }}
            nextCase={(symptomId) => {
              const next = (scenarios.findIndex((s) => s.id === symptomId) + 1) % scenarios.length
              chooseScenario(scenarios[next].id)
              to('trial')
            }}
            diagnose={() => diagnose()}
            view={(idx, id) => {
              openScene(idx, id)
              goBack(true)
            }}
          />
        )}
        <footer className="wrap">
          <span>Use com o veículo parado em local seguro.</span>
          <button onClick={() => setModal('help')}>
            <Info />
            Sobre o Eixo 3D
          </button>
        </footer>
        {modal === 'help' && (
          <Dialog close={close} title="Sobre o Eixo 3D">
            <div className="prose">
              {trialBuild && (
                <p>
                  Em Casos guiados, escolha um dos três exercícios e toque em “Iniciar simulação”. Use
                  dados fictícios. Os relatos de teste ficam separados dos registros do aplicativo
                  original.
                </p>
              )}
              <p>
                Eixo 3D Pro 2.0 organiza a frota e oferece uma bancada didática. O menu e o painel
                aceitam três idiomas. O conteúdo técnico permanece em português. Os modelos 3D são
                genéricos, sem escala, e não comprovam a compatibilidade das peças.
              </p>
              <h3>Como explorar</h3>
              <p>
                Arraste para girar, use dois dedos para aproximar e toque em uma peça ou no nome dela. A
                vista explodida ilustra a posição dos componentes, sem indicar a ordem de desmontagem.
              </p>
              {portable ? (
                <p>
                  Esta cópia funciona sem internet. Os dados ficam somente na memória desta aba e são
                  apagados ao recarregar ou fechar o arquivo. Use “Baixar relato” para guardar um caso.
                </p>
              ) : (
                <>
                  <h3>Dados e uso offline</h3>
                  <p>
                    A garagem e o histórico ficam somente neste navegador. Evite dados pessoais. Limpar
                    os dados do site apaga esses registros. Faça o primeiro acesso com internet e
                    aguarde o carregamento para usar offline.
                  </p>
                  <h3>Instalar no celular</h3>
                  <p>
                    No navegador, abra o menu e escolha “Instalar aplicativo” ou “Adicionar à Tela de
                    Início”. No Safari do iPhone, use o menu Compartilhar.
                  </p>
                </>
              )}
              <p className="caution">
                <ShieldAlert />A triagem não substitui inspeção profissional nem autoriza rodar. Em
                risco, pare com segurança e acione assistência.
              </p>
            </div>
          </Dialog>
        )}
        {(modal === 'sets' || modal === 'search') && (
          <Dialog
            close={close}
            title={modal === 'search' ? 'Buscar no catálogo' : 'Conjuntos do veículo'}
          >
            {modal === 'search' && (
              <label className="searchField">
                <Search />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => search(e.target.value)}
                  placeholder="Ex. filtro, mangote, partida…"
                  aria-label="Palavra para buscar"
                />
              </label>
            )}
            <div className="resultList">
              {(modal === 'sets' ? catalog.map(({ name }, si) => ({ si, name, i: -1 })) : found).map(
                ({ si, name, i }) => (
                  <button key={si + 'a' + i} onClick={() => openScene(si, i)}>
                    <img src={img(si, i < 0 ? 'set' : i)} alt="" />
                    <div>
                      <b>{name}</b>
                      <small>{i < 0 ? catalog[si].system + ' · 8 peças' : catalog[si].name}</small>
                    </div>
                    <ChevronRight />
                  </button>
                ),
              )}
              {modal === 'search' &&
                match.map((m) => (
                  <button key={m} onClick={() => diagnose(m)}>
                    <Activity />
                    <div>
                      <b>{m}</b>
                      <small>Iniciar diagnóstico</small>
                    </div>
                    <ChevronRight />
                  </button>
                ))}
              {modal === 'search' && !match.length && !found.length && (
                <p>Nenhum resultado. Tente outro nome para a peça.</p>
              )}
            </div>
          </Dialog>
        )}
      </Shell>
    </Locale.Provider>
  )
}
const root = createRoot(document.getElementById('root')!)
try {
  if (!portable) migrate(localStorage, trialBuild)
  root.render(<App />)
} catch {
  root.render(
    <main className="wrap sub">
      <h1>Dados locais indisponíveis</h1>
      <p>
        O histórico original foi preservado. Confira as permissões e o espaço deste navegador antes de
        recarregar.
      </p>
      <button className="primary" onClick={() => location.reload()}>
        Tentar novamente
      </button>
    </main>,
  )
}
if (import.meta.env.PROD && !portable && 'serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('/sw.js')
    .catch(() => console.warn('Sem cache offline neste navegador.'))
}
