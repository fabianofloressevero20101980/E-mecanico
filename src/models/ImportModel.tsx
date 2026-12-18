import { useEffect, useRef, useState } from 'react'
import { Box, RotateCcw } from 'lucide-react'
export function ImportModel() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const task = useRef<AbortController | null>(null)
  const [message, set] = useState('Escolha um modelo local autorizado.')
  const [progress, change] = useState(0)
  const [reset, remember] = useState<() => void>()
  useEffect(() => () => task.current?.abort(), [])
  async function open(file: File) {
    task.current?.abort()
    const job = new AbortController()
    task.current = job
    remember(undefined)
    change(0)
    try {
      if (!/\.(glb|gltf)$/i.test(file.name) || file.size > 25 * 1024 * 1024)
        throw Error('Use GLB ou glTF com até 25 MB.')
      set('Lendo arquivo…')
      const buffer = await new Promise<ArrayBuffer>((ok, no) => {
        const reader = new FileReader()
        job.signal.addEventListener('abort', () => reader.abort(), { once: true })
        reader.onabort = () => no(Error('Cancelado'))
        reader.onerror = () => no(Error('Falha na leitura.'))
        reader.onprogress = (e) => {
          if (e.lengthComputable) change(Math.round((75 * e.loaded) / e.total))
        }
        reader.onload = () => ok(reader.result as ArrayBuffer)
        reader.readAsArrayBuffer(file)
      })
      if (job.signal.aborted) return
      set('Preparando geometria…')
      change(80)
      const { show } = await import('./loader')
      if (job.signal.aborted) return
      const restore = await show(buffer, canvas.current!, job.signal)
      if (!job.signal.aborted) {
        remember(() => restore)
        change(100)
        set('Modelo local carregado · Arraste para girar')
      }
    } catch (e) {
      if (!job.signal.aborted) {
        change(0)
        set(e instanceof Error ? e.message : 'Modelo incompatível ou WebGL indisponível.')
      }
    }
  }
  return (
    <main className="wrap sub">
      <div className="intro">
        <h1>Modelos 3D</h1>
      </div>
      <section className="panel pad">
        <div className="spread">
          <label className="upload">
            <Box />
            Abrir GLB ou glTF
            <input
              aria-label="Abrir modelo"
              type="file"
              accept=".glb,.gltf"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void open(f)
                e.target.value = ''
              }}
            />
          </label>
          {reset && (
            <button className="textbtn" onClick={reset}>
              <RotateCcw />
              Restaurar vista
            </button>
          )}
        </div>
        <p role="status">{message}</p>
        <progress value={progress} max={100} />
        <div className="stage imported">
          <canvas ref={canvas} style={{ opacity: reset ? 1 : 0 }} />
          {!reset && <Box />}
        </div>
        <p>
          glTF 2.0 com recursos incorporados, até 25 MB. Use somente arquivos confiáveis. Visualização
          temporária, sem upload, validação de compatibilidade ou instruções de montagem.
        </p>
      </section>
    </main>
  )
}
