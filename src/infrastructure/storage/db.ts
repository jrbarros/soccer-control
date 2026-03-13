import Dexie, { type Table } from 'dexie'

import type { MatchRecord } from '@/domain/types/match'

interface KeyValueEntry {
  key: string
  value: MatchRecord | null
}

export class RachaDatabase extends Dexie {
  keyValue!: Table<KeyValueEntry, string>
  matches!: Table<MatchRecord, string>

  constructor() {
    super('racha-arbitragem-db')

    this.version(1).stores({
      keyValue: '&key',
      matches: '&id, updatedAt, endedAt',
    })
  }
}

export const db = new RachaDatabase()
