import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Layers,
  Maximize,
  Minimize,
  RotateCcw,
  Plus,
  Minus,
  Hand,
  Move3d,
  Scan,
  Rotate3d,
  Eye,
  EyeOff,
} from 'lucide-react'
import type { createViewer, Options } from './viewer'
import { img, catalog } from './catalog'
type Marker = { x: number; y: number; part: number; ax: number; ay: number }
export function Stage({
  scene,
  selected,
  select,
  isolated,
  isolate,
  exploded,
  explode,
}: {
  scene: number
  selected: number
  select: (i: number) => void
  isolated: boolean
  isolate: (b: boolean) => void
  exploded: boolean
  explode: (b: boolean) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const onPick = useRef(select)
  useEffect(() => {
    onPick.current = select
  }, [select])
  const editor = useRef<ReturnType<typeof createViewer> | null>(null)
  const [mode, setMode] = useState<'wait' | '3d' | 'flat'>('wait')
  const [full, setFull] = useState(false),
    [tags, setTags] = useState(true)
  const [markers, setMarkers] = useState<Marker[]>([])
  const opts = useRef<Options>({ scene, selected, isolate: isolated, exploded })
  const names = catalog[scene].items
  useEffect(() => {
    let cancel = false,
      ro: ResizeObserver | undefined,
      id = 0
    const el = ref.current!
    function flat() {
      if (!cancel) {
        setMode('flat')
        editor.current?.dispose()
        editor.current = null
        ro?.disconnect()
      }
    }
    el.addEventListener('webglcontextlost', flat)
    import('./viewer')
      .then(({ createViewer }) => {
        if (cancel) return
        if (!el.getContext('webgl2', { alpha: true, antialias: true })) {
          flat()
          return
        }
        const view = (editor.current = createViewer(el, (id) => onPick.current(id), setMarkers))
        const size = () => view.resize(el.clientWidth, el.clientHeight)
        size()
        view.update(opts.current)
        ro = new ResizeObserver(size)
        ro.observe(el)
        id = requestAnimationFrame(() => {
          if (!cancel && editor.current) setMode('3d')
        })
      })
      .catch(flat)
    return () => {
      cancel = true
      cancelAnimationFrame(id)
      el.removeEventListener('webglcontextlost', flat)
      ro?.disconnect()
      editor.current?.dispose()
      editor.current = null
    }
  }, [])
  useEffect(() => {
    opts.current = { scene, selected, isolate: isolated, exploded }
    editor.current?.update(opts.current)
  }, [scene, exploded, selected, isolated])
  useEffect(() => {
    if (!full) return
    const leave = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFull(false)
    }
    window.addEventListener('keydown', leave)
    document.body.classList.add('fullscreen')
    return () => {
      document.body.classList.remove('fullscreen')
      window.removeEventListener('keydown', leave)
    }
  }, [full])
  const tools = [
    ['Aproximar', Plus, () => editor.current?.zoom(1.25)],
    ['Afastar', Minus, () => editor.current?.zoom(0.8)],
    ['Girar 30 graus', Rotate3d, () => editor.current?.rotate()],
    ['Restaurar vista', RotateCcw, () => editor.current?.reset()],
  ] as const
  const preview = img(scene, isolated ? selected : exploded ? 'open' : 'closed')
  return (
    <div className={'stage' + (full ? ' full' : '')} aria-label="Visualizador de peças">
      <div className="graph" />
      {mode !== '3d' && (
        <img
          className="still"
          src={preview}
          alt={isolated ? names[selected].name : catalog[scene].name}
        />
      )}
      <canvas
        ref={ref}
        style={{ opacity: mode === '3d' ? 1 : 0 }}
        aria-label="Modelo 3D. Arraste para girar ou use os botões de controle."
      />
      {mode === '3d' &&
        tags &&
        markers.map(({ x, y, part, ax, ay }) => (
          <div
            key={part}
            className={'pin' + (selected === part ? ' chosen' : '')}
            style={{ top: y, left: x }}
          >
            <i
              style={{
                transform: 'rotate(' + Math.atan2(ay - y, ax - x) + 'rad)',
                width: Math.hypot(ax - x, ay - y),
              }}
            />
            <button
              onClick={() => select(part)}
              title={names[part].name}
              aria-label={'Ver ' + names[part].name}
            >
              {part + 1}
            </button>
          </div>
        ))}
      <div className="stagebar">
        {isolated ? (
          <button className="backSet" onClick={() => isolate(false)}>
            <Box />
            Ver conjunto
          </button>
        ) : (
          <div className="switch">
            <button
              className={!exploded ? 'on' : ''}
              aria-pressed={!exploded}
              onClick={() => explode(false)}
            >
              <Box />
              Montada
            </button>
            <button
              className={exploded ? 'on' : ''}
              aria-pressed={exploded}
              onClick={() => explode(true)}
            >
              <Layers />
              Explodida
            </button>
          </div>
        )}
        <div className="inline canvasButtons">
          {mode === '3d' && !isolated && exploded && (
            <button
              title={tags ? 'Ocultar marcadores' : 'Exibir marcadores'}
              aria-label={tags ? 'Ocultar marcadores' : 'Exibir marcadores'}
              onClick={() => setTags(!tags)}
            >
              {tags ? <Eye /> : <EyeOff />}
            </button>
          )}
          <button
            aria-label={full ? 'Sair da tela cheia' : 'Tela cheia'}
            title={full ? 'Sair da tela cheia' : 'Tela cheia'}
            onClick={() => setFull(!full)}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      {mode === '3d' && (
        <div className="tools">
          {tools.map(([name, Icon, fn]) => (
            <button key={name} title={name} aria-label={name} onClick={fn}>
              <Icon />
            </button>
          ))}
        </div>
      )}
      <div className="stagefoot">
        {full && selected >= 0 ? (
          <button className="backSet" onClick={() => isolate(!isolated)}>
            <Scan />
            {names[selected].name} · {isolated ? 'Mostrar tudo' : 'Isolar'}
          </button>
        ) : mode === '3d' ? (
          <span>
            <Hand size={16} />
            Arraste para girar<span className="widehint"> · Use a roda para ampliar</span>
          </span>
        ) : mode === 'flat' ? (
          <span>
            <Move3d />
            Vista 2D · 3D indisponível neste dispositivo
          </span>
        ) : (
          <span>Carregando 3D…</span>
        )}
      </div>
    </div>
  )
}
