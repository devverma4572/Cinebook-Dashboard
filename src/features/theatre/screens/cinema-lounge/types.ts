export interface Auditorium {
  id: string
  name: string
  projection: string
  soundSystem: string
  seatCapacity: number
  rowsCount: number
  seatsPerRow: number
  status: 'active' | 'inactive'
  isPreview?: boolean
}

export type AuditoriumFilter =
  | 'all'
  | 'imax'
  | 'dolby'
  | 'vip'