
import { Armchair } from 'lucide-react'

export interface SeatCategory {
  id: string
  name: string
  price: number
  color: string
}

export type SeatStatus = 'available' | 'blocked'

export interface SeatData {
  id: string
  row: string
  number: number
  categoryId: string
  status: SeatStatus
  price: number

  // Tracks individual seat customizations.
  categoryOverride?: boolean
  priceOverride?: boolean
}

export interface SeatRow {
  id: string
  label: string
  categoryId: string
  seats: SeatData[]
  aislesAfter: number[]
}

export interface SeatingSection {
  id: string
  name: string
  rows: SeatRow[]
}

interface SeatProps {
  seat: SeatData
  category: SeatCategory
  selected: boolean
  onClick: (seat: SeatData) => void
}

export default function Seat({
  seat,
  category,
  selected,
  onClick,
}: SeatProps) {
  const isBlocked = seat.status === 'blocked'

  return (
    <button
      type="button"
      onClick={() => onClick(seat)}
      title={`${seat.row}${seat.number} · ${category.name} · ₹${seat.price} · ${seat.status}`}
      aria-label={`Seat ${seat.row}${seat.number}, ${category.name}, ${seat.status}`}
      aria-pressed={selected}
      style={{
        backgroundColor: selected
          ? '#E50946'
          : isBlocked
            ? '#25252d'
            : category.color,

        borderColor: selected
          ? '#E50946'
          : isBlocked
            ? '#555'
            : category.color,
      }}
      className={`
        w-[24px] h-[24px] sm:w-[27px] sm:h-[27px]
        rounded-[6px] border
        flex items-center justify-center
        transition-all duration-150
        ${isBlocked && !selected ? 'opacity-50' : ''}
        ${!isBlocked && !selected ? 'hover:brightness-125' : ''}
        ${selected ? 'shadow-[0_0_10px_rgba(229,9,70,0.4)]' : ''}
      `}
    >
      <Armchair
        size={13}
        color="#FFFFFF"
        strokeWidth={1.8}
      />
    </button>
  )
}
