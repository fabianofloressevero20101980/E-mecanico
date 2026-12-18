import { useEffect, useState } from 'react'
import { empty, type Journal } from '../domain/workshop'
import type { WorkshopRepository } from './ports'
import { portable, trialBuild } from '../store'

export class BrowserJournal implements WorkshopRepository {
  private db: Promise<IDBDatabase>
  constructor(name: string) {
    this.db = new Promise((resolve, reject) => {
      const req = indexedDB.open(name, 1)
      req.onupgradeneeded = () => req.result.createObjectStore('journal')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
      req.onblocked = () => reject(Error('Feche outras abas do aplicativo.'))
    })
  }
  async load(): Promise<Journal> {
    const db = await this.db
    return new Promise((resolve, reject) => {
      const request = db.transaction('journal').objectStore('journal').get('fleet')
      request.onsuccess = () => resolve(request.result ?? empty())
      request.onerror = () => reject(request.error)
    })
  }
  async commit(next: Journal, revision: number): Promise<void> {
    const db = await this.db
    return new Promise((resolve, reject) => {
      const tx = db.transaction('journal', 'readwrite')
      const store = tx.objectStore('journal')
      const read = store.get('fleet')
      let conflict = false
      read.onsuccess = () => {
        if ((read.result?.revision ?? 0) !== revision) {
          conflict = true
          tx.abort()
          return
        }
        store.put(next, 'fleet')
      }
      tx.oncomplete = () => resolve()
      tx.onabort = () =>
        reject(
          Error(
            conflict
              ? 'Outra aba alterou os dados. Recarregue antes de gravar.'
              : 'Falha ao gravar. Verifique o espaço disponível.',
          ),
        )
    })
  }
}
export type Save = (next: Journal) => Promise<boolean>
export function useJournal() {
  const [store] = useState(() =>
    portable ? null : new BrowserJournal(trialBuild ? 'eixo-pro-demo' : 'eixo-pro'),
  )
  const [journal, set] = useState<Journal>(empty)
  const [status, change] = useState<'ready' | 'loading' | 'blocked'>(portable ? 'ready' : 'loading')
  const [busy, lock] = useState(false)
  useEffect(() => {
    if (store)
      store
        .load()
        .then((j) => {
          set(j)
          change('ready')
        })
        .catch(() => change('blocked'))
  }, [store])
  const save: Save = async (data) => {
    if (status !== 'ready' || busy) return false
    lock(true)
    try {
      const next = { ...data, revision: journal.revision + 1 }
      await store?.commit(next, journal.revision)
      set(next)
      return true
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Falha no armazenamento.')
      return false
    } finally {
      lock(false)
    }
  }
  return { journal, save, status, busy }
}
