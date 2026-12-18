import type { Journal, Order, Inspection } from '../domain/workshop'
import type { Truck } from '../domain/vehicles'
export type Principal = { tenantId: string; subject: string; roles: readonly string[] }
export interface Identity {
  current(): Promise<Principal | null>
  signOut(): Promise<void>
}
export interface WorkshopRepository {
  load(): Promise<Journal>
  commit(next: Journal, expectedRevision: number): Promise<void>
}
export interface PostgreSQLGateway {
  listFleet(actor: Principal): Promise<Truck[]>
  saveEvent(
    actor: Principal,
    event: Order | Inspection,
    expectedRevision: number,
    requestId: string,
  ): Promise<number>
}
export interface MediaStorage {
  put(owner: Principal, content: Blob, checksum: string): Promise<string>
  get(owner: Principal, key: string): Promise<Blob>
}
export type Change = { id: string; revision: number; vehicleId: string; payload: Order | Inspection }
export interface OfflineSync {
  exchange(
    actor: Principal,
    cursor: string,
    queue: readonly Change[],
  ): Promise<{ cursor: string; accepted: string[]; conflicts: Change[]; incoming: Change[] }>
}
export interface TelemetryReader {
  readings(
    vehicleId: string,
    signal: AbortSignal,
  ): AsyncIterable<
    Readonly<{ time: string; source: string; metric: string; value: number; unit: string }>
  >
}
export interface EvidenceAssistant {
  suggest(input: {
    redactedNotes: string
    consentedImages: readonly Blob[]
    sourceIds: readonly string[]
  }): Promise<ReadonlyArray<{ hypothesis: string; uncertainty: string; citations: string[] }>>
}
