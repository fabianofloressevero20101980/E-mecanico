import { useState } from 'react'
import { Play, RotateCcw, FlaskConical, ShieldAlert, Scan } from 'lucide-react'
import { catalog, locate } from '../catalog'
import { Principles } from './Principles'
import { Challenge } from './Challenge'
import { Stage } from '../Stage'
import {
  advance,
  consequence,
  faults,
  measures,
  probe,
  probes,
  start,
  tests,
  tune,
  type State,
  type Fault,
  type Test,
} from './engine'
const pc = (n: number) => Math.round(n * 100)
export function Bench({ initial, quick }: { initial: Fault; quick: () => void }) {
  const [challenge, setChallenge] = useState(false)
  const [s, update] = useState(() => start(initial))
  const [log, setLog] = useState<ReturnType<typeof probe>[]>([])
  const [curve, plot] = useState<State[]>([s])
  const def = faults[s.fault]
  const summary = measures(s)
  const { scene, part } = locate(def.part)
  const [selected, select] = useState(part)
  const [isolated, isolate] = useState(false)
  const [exploded, explode] = useState(true)
  const item = catalog[scene].items[selected]
  function reset(fault: Fault) {
    const state = start(fault)
    update(state)
    plot([state])
    setLog([])
    isolate(false)
    explode(true)
    select(locate(faults[fault].part).part)
  }
  function tick(n: number) {
    const batch = []
    let next = s
    while (n-- > 0 && !next.stopped) {
      next = advance(next)
      batch.push(next)
    }
    update(next)
    plot([...curve, ...batch].slice(-40))
  }
  function check(test: Test) {
    setLog([probe(s, test), ...log].slice(0, 8))
  }
  const values =
    def.system === 'Admissão'
      ? ([
          ['Pressão relativa', summary.pressure],
          ['Leitura MAP', summary.reading],
        ] as const)
      : def.system === 'Partida'
        ? ([
            ['Reserva', s.reserve],
            ['Esforço de partida', summary.torque],
          ] as const)
        : ([
            ['Troca térmica', summary.rejection],
            ['Calor acumulado', summary.heat],
          ] as const)
  const metric = (state: State) =>
    def.system === 'Admissão'
      ? state.fault === 'sensor'
        ? measures(state).signal
        : 1 - measures(state).pressure
      : def.system === 'Partida'
        ? 1 - measures(state).torque
        : state.heat
  return (
    <main className="wrap">
      <div className="intro">
        <div>
          <small className="kicker">Treinamento · Simulação</small>
          <h1>Bancada virtual</h1>
        </div>
        <div className="buttonRow">
          <button className="primary" onClick={() => setChallenge(!challenge)}>
            {challenge ? 'Voltar à bancada' : 'Desafio de diagnóstico'}
          </button>
          <button className="secondary" onClick={quick}>
            Casos guiados
          </button>
        </div>
      </div>
      {challenge ? (
        <Challenge
          initial={def.system}
          explore={(f) => {
            reset(f)
            setChallenge(false)
            window.scrollTo(0, 0)
          }}
        />
      ) : (
        <div className="workGrid bench">
          <section>
            <div className="panel pad">
              <label>
                Falha simulada
                <select value={s.fault} onChange={(e) => reset(e.target.value as Fault)}>
                  {Object.entries(faults).map(([id, f]) => (
                    <option key={id} value={id}>
                      {f.system} · {f.title}
                    </option>
                  ))}
                </select>
              </label>
              <h2>{def.symptom}</h2>
              <p>{def.mechanism}</p>
              <small>{def.path}</small>
            </div>
            <Stage {...{ scene, selected, select, isolated, isolate, exploded, explode }} />
            <div className="panel pad">
              <div className="spread">
                <h3>{item.name}</h3>
                <button className="textbtn" onClick={() => isolate(!isolated)}>
                  <Scan />
                  {isolated ? 'Ver conjunto' : 'Isolar peça'}
                </button>
              </div>
              <p>{item.description}</p>
            </div>
            <section className="panel pad">
              <h2>Ensaios virtuais</h2>
              <p>
                Compare com a referência sem falha sob a mesma demanda. Cada leitura fica registrada no
                passo atual.
              </p>
              <div className="buttonRow">
                {probes[def.system].map((k) => (
                  <button key={k} className="secondary" onClick={() => check(k)}>
                    <FlaskConical />
                    {tests[k]}
                  </button>
                ))}
              </div>
              {log.map((l, i) => (
                <div className="reading" key={i}>
                  <strong>{tests[l.id]}</strong>
                  <small>
                    Passo {l.step} · referência {pc(l.baseline)} · obtido {pc(l.observed)}
                  </small>
                  <b>
                    {l.delta > 0 ? '+' : ''}
                    {pc(l.observed) - pc(l.baseline)}
                  </b>
                </div>
              ))}
              {!!log.length && <p className="explain">{def.compare}</p>}
              <Principles system={def.system} />
            </section>
          </section>
          <aside className="panel pad controls">
            <div className="spread">
              <h2>Condições</h2>
              <button className="textbtn" onClick={() => reset(s.fault)}>
                <RotateCcw />
                Reiniciar
              </button>
            </div>
            <p>Índices didáticos de 0 a 100, sem unidades físicas ou calibração de fabricante.</p>
            {(['load', 'damage', 'wind'] as const)
              .filter((k) => k !== 'wind' || def.system === 'Arrefecimento')
              .map((k) => (
                <label key={k}>
                  <span className="spread">
                    {{ load: 'Demanda', damage: 'Intensidade da falha', wind: 'Fluxo frontal' }[k]}
                    <b>{pc(s.params[k])}</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    disabled={s.stopped}
                    value={pc(s.params[k])}
                    onChange={(e) => {
                      const next = tune(s, { [k]: Number(e.target.value) / 100 })
                      update(next)
                      plot([...curve.slice(0, -1), next])
                    }}
                  />
                </label>
              ))}
            <div className="readouts">
              {values.map(([k, n]) => (
                <div key={k}>
                  <small>{k}</small>
                  <strong>{pc(n)}</strong>
                </div>
              ))}
            </div>
            <div className="spread">
              <small>
                {def.system === 'Arrefecimento'
                  ? 'Calor acumulado'
                  : def.system === 'Partida'
                    ? 'Perda de esforço'
                    : s.fault === 'sensor'
                      ? 'Desvio do sinal'
                      : 'Perda de pressão'}
              </small>
              <small>Passo {s.step}</small>
            </div>
            <svg
              className="curve"
              role="img"
              aria-label="Evolução do ensaio"
              viewBox="0 0 300 96"
              preserveAspectRatio="none"
            >
              <polyline
                stroke="currentColor"
                fill="none"
                strokeWidth="2"
                points={curve
                  .map((v, i) =>
                    [(i * 292) / Math.max(8, curve.length - 1) + 4, 90 - metric(v) * 84].join(','),
                  )
                  .join(' ')}
              />
              <circle
                cx={((curve.length - 1) * 292) / Math.max(8, curve.length - 1) + 4}
                cy={90 - metric(s) * 84}
                r={3}
                fill="currentColor"
              />
            </svg>
            <div className="buttonRow">
              <button className="primary" disabled={s.stopped} onClick={() => tick(1)}>
                <Play />
                Avançar
              </button>
              <button className="secondary" disabled={s.stopped} onClick={() => tick(5)}>
                5 passos
              </button>
            </div>
            <p role="status" className={s.stopped ? 'caution' : 'explain'}>
              {s.stopped && <ShieldAlert />}
              {consequence(s)}
            </p>
          </aside>
        </div>
      )}
    </main>
  )
}
