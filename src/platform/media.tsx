import { useEffect, useState } from 'react'
import { Camera, X } from 'lucide-react'
export async function compress(file: File) {
  if (!['image/jpeg', 'image/webp', 'image/png'].includes(file.type) || file.size > 15000000)
    throw Error('Selecione JPEG, PNG ou WebP com até 15 MB.')
  const bitmap = await createImageBitmap(file)
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(bitmap.width * scale))
    canvas.height = Math.max(1, Math.round(bitmap.height * scale))
    canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return await new Promise<Blob>((ok, no) =>
      canvas.toBlob((b) => (b ? ok(b) : no(Error('Imagem inválida'))), 'image/jpeg', 0.84),
    )
  } finally {
    bitmap.close()
  }
}
export function Photo({ image, alt }: { image: Blob; alt: string }) {
  const [url, set] = useState('')
  useEffect(() => {
    const src = URL.createObjectURL(image)
    set(src)
    return () => URL.revokeObjectURL(src)
  }, [image])
  return url ? <img src={url} alt={alt} /> : null
}
export function Photos({
  files,
  change,
  onProcessing,
}: {
  files: Blob[]
  change?: (files: Blob[]) => void
  onProcessing?: (busy: boolean) => void
}) {
  const [busy, lock] = useState(false)
  return (
    <div className="photos">
      {files.map((file, i) => (
        <div key={i}>
          <button
            type="button"
            onClick={(e) => e.currentTarget.parentElement!.querySelector('dialog')!.showModal()}
          >
            <Photo image={file} alt={'Foto ' + (i + 1)} />
          </button>
          <dialog>
            <Photo image={file} alt="Evidência ampliada" />
            <button
              className="secondary block"
              type="button"
              onClick={(e) => e.currentTarget.closest('dialog')!.close()}
            >
              Fechar foto
            </button>
          </dialog>
          {change && (
            <button
              className="remove"
              disabled={busy}
              aria-label="Remover foto"
              type="button"
              onClick={() => change(files.filter((_, k) => k !== i))}
            >
              <X />
            </button>
          )}
        </div>
      ))}
      {change && files.length < 5 && (
        <label className="upload">
          <Camera />
          {busy ? 'Processando…' : 'Anexar fotos'}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={busy}
            onChange={async (e) => {
              const selected = Array.from(e.target.files ?? [])
              e.target.value = ''
              if (selected.length + files.length > 5) {
                alert('Máximo de cinco fotos.')
                return
              }
              lock(true)
              onProcessing?.(true)
              try {
                const updated = [...files]
                for (const file of selected) updated.push(await compress(file))
                change(updated)
              } catch {
                alert('Confira a imagem. Use JPEG, PNG ou WebP com até 15 MB.')
              } finally {
                lock(false)
                onProcessing?.(false)
              }
            }}
          />
        </label>
      )}
      {change && <small>Até 5 imagens locais. Evite rostos, placas e documentos.</small>}
    </div>
  )
}
