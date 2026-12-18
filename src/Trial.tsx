import { useState } from 'react'
import {
  BatteryCharging,
  Box,
  Check,
  CircleCheck,
  FlaskConical,
  Gauge,
  Play,
  Thermometer,
} from 'lucide-react'
import { catalog, routeFor, sceneOf } from './catalog'
import { scenarios, type Scenario } from './scenarios'
import { Stage } from './Stage'
import type { Case } from './store'

const icons = { power: Gauge, slow: BatteryCharging, heat: Thermometer }

export function Trial({
  scenarioId,
  change,
  history,
  run,
  explore,
}: {
  scenarioId: Scenario['id']
  change: (id: Scenario['id']) => void
  history: Case[]
  run: (scenario: Scenario) => void
  explore: (scene: number, part?: number) => void
}) {
  const [exploded, explode] = useState(true)
  const current = scenarios.find((s) => s.id === scenarioId)!
  const scene = sceneOf(routeFor(current.id)!.assembly)
  const assembly = catalog[scene]
  const done = new Set(history.filter((c) => c.guided && c.simulated).map((c) => c.symptomId))
  const count = scenarios.filter((s) => done.has(s.id)).length
  return (
    <div className="trial">
      <div className="intro">
        <h1>Simulador de falhas</h1>
        <span className="tag">
          <FlaskConical />
          Treinamento
        </span>
      </div>
      <div className="trialGrid">
        <section className="demoModel" aria-label="Conjunto ilustrativo">
          <Stage
            scene={scene}
            selected={-1}
            select={(id) => explore(scene, id)}
            isolated={false}
            isolate={() => {}}
            exploded={exploded}
            explode={explode}
          />
          <button className="modelLink" onClick={() => explore(scene)}>
            <Box />
            <strong>{assembly.name}</strong>
            <span>Ver {assembly.items.length} peças</span>
          </button>
        </section>
        <section className="panel scenarios" aria-label="Casos simulados">
          <div className="spread">
            <h2>Escolha um caso</h2>
            <small aria-live="polite">
              {count} de {scenarios.length} salvos
            </small>
          </div>
          <div className="caseOptions">
            {scenarios.map((scenario) => {
              const Icon = icons[scenario.id]
              return (
                <button
                  key={scenario.id}
                  aria-pressed={scenario.id === scenarioId}
                  onClick={() => {
                    change(scenario.id)
                    explode(true)
                  }}
                >
                  <span className="caseIcon">
                    <Icon />
                  </span>
                  <span className="caseText">
                    <b>
                      {scenario.symptom}
                      {done.has(scenario.id) && <CircleCheck aria-label="Caso salvo" />}
                    </b>
                    <small>{scenario.hint}</small>
                  </span>
                  <span className="caseChoice">{scenario.id === scenarioId && <Check />}</span>
                </button>
              )
            })}
          </div>
          <button className="primary block" onClick={() => run(current)}>
            <Play fill="currentColor" />
            Iniciar simulação
          </button>
          <p>Casos fictícios com peças ilustrativas. A simulação não confirma a causa da falha.</p>
        </section>
      </div>
    </div>
  )
}
