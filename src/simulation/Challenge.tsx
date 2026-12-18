import { useState } from 'react'
import { FlaskConical, Box, RotateCcw } from 'lucide-react'
import { faults, probes, tests, type Fault, type Test } from './engine'
import { situations, candidates, puzzle, pair, review, type Circuit } from './exercise'

const value = (n: number) => Math.round(n * 100)
function reading(observation: ReturnType<typeof pair>['first']) {
  const delta = value(observation.observed) - value(observation.baseline)
  return (
    <div>
      <b>{value(observation.observed)}</b>
      <small>
        Ref. {value(observation.baseline)} · Δ {delta > 0 ? '+' : ''}
        {delta}
      </small>
    </div>
  )
}

export function Challenge({ initial, explore }: { initial: Circuit; explore: (f: Fault) => void }) {
  const [hidden, hide] = useState(() => puzzle(initial, Math.random()))
  const [tested, run] = useState<Test[]>([])
  const [guess, pick] = useState<Fault | ''>('')
  const [evidence, cite] = useState<Test | ''>('')
  const [result, reveal] = useState<ReturnType<typeof review>>()
  const system = faults[hidden].system
  const thermal = system === 'Arrefecimento'
  function begin(next: Circuit) {
    const choices = candidates(next).filter((f) => f !== hidden)
    hide(choices[Math.floor(Math.random() * choices.length)])
    run([])
    pick('')
    cite('')
    reveal(undefined)
  }
  return (
    <div className="workGrid bench challenge">
      <section>
        <section className="panel pad">
          <label>
            Circuito virtual
            <select value={system} onChange={(e) => begin(e.target.value as Circuit)}>
              {Object.keys(situations).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <small className="kicker">Caso com falha oculta</small>
          <h2>{situations[system]}</h2>
          <p>
            Há uma falha injetada. Compare pelo menos dois ensaios em duas condições. Os índices vão de
            0 a 100 e não representam medidas do caminhão.
          </p>
          <p className="explain">
            {thermal
              ? 'O fluxo frontal passa de baixo para alto com demanda constante.'
              : 'A demanda passa de baixa para alta sem alterar a falha.'}{' '}
            Cada ensaio recomeça no mesmo estado. Δ indica a diferença em relação à referência sem
            falha.
          </p>
          <div className="buttonRow">
            {probes[system].map((k) => (
              <button
                className="secondary"
                key={k}
                disabled={!!result || tested.includes(k)}
                onClick={() => run([...tested, k])}
              >
                <FlaskConical />
                {tests[k]}
              </button>
            ))}
          </div>
        </section>
        {!!tested.length && (
          <section className="panel pad" aria-live="polite">
            <h2>Resultados dos ensaios</h2>
            {[...new Set(result ? [...tested, result.expected] : tested)].map((k) => {
              const values = pair(hidden, k)
              return (
                <div key={k} className="testPair">
                  <h3>
                    {tests[k]} {!tested.includes(k) && ' · Revisão'}
                  </h3>
                  <div className="readouts">
                    <div>
                      <small>{thermal ? 'Pouco ar' : 'Baixa demanda'}</small>
                      {reading(values.first)}
                    </div>
                    <div>
                      <small>{thermal ? 'Muito ar' : 'Alta demanda'}</small>
                      {reading(values.second)}
                    </div>
                  </div>
                </div>
              )
            })}
          </section>
        )}
      </section>
      <aside className="panel pad controls">
        <div className="spread">
          <h2>Seu diagnóstico</h2>
          <button className="textbtn" onClick={() => begin(system)}>
            <RotateCcw />
            Novo caso
          </button>
        </div>
        {!result ? (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (guess && evidence && tested.length >= 2)
                reveal(review(hidden, guess, evidence, tested))
            }}
          >
            <p>
              {tested.length} de {probes[system].length} ensaios concluídos. Qual hipótese explica o
              desvio observado?
            </p>
            <label>
              Hipótese
              <select required value={guess} onChange={(e) => pick(e.target.value as Fault)}>
                <option value="">Escolher hipótese</option>
                {candidates(system).map((f) => (
                  <option key={f} value={f}>
                    {faults[f].title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Evidência principal
              <select required value={evidence} onChange={(e) => cite(e.target.value as Test)}>
                <option value="">Escolher ensaio</option>
                {tested.map((t) => (
                  <option key={t} value={t}>
                    {tests[t]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="primary block"
              type="submit"
              disabled={!guess || !evidence || tested.length < 2}
            >
              Conferir hipótese
            </button>
            <small>
              Exercício isolado. Nenhuma anotação é enviada ao prontuário ou usada para liberar o
              veículo.
            </small>
          </form>
        ) : (
          <div role="status" className="debrief">
            <p className="explain">
              {result.correct
                ? result.supported
                  ? 'Hipótese e evidência corretas.'
                  : 'Você acertou a falha. Reveja a evidência escolhida.'
                : 'A hipótese diverge da falha injetada.'}
            </p>
            <h3>{faults[hidden].title}</h3>
            <p>{faults[hidden].mechanism}</p>
            <p>
              O ensaio decisivo foi <b>{tests[result.expected]}</b>. Os índices obtidos foram{' '}
              {value(result.support.first.observed)} e {value(result.support.second.observed)}.
            </p>
            {!result.supported && (
              <p>
                O ensaio escolhido, {tests[result.cited.id].toLowerCase()}, ficou na referência nas duas
                condições.
              </p>
            )}
            <p>{result.alternative}</p>
            <button className="primary block" onClick={() => explore(hidden)}>
              <Box />
              Examinar na bancada 3D
            </button>
          </div>
        )}
      </aside>
    </div>
  )
}
