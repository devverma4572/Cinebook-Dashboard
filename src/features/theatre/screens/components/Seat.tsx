import { Armchair } from 'lucide-react'

export type SeatCategory = 'standard' | 'premium'

export interface SeatData {
  id: string
  row: string
  number: number
  category: SeatCategory
  status: 'available' | 'blocked'
}

interface SeatProps {
  seat: SeatData
  selected: boolean
  onClick: (seat: SeatData) => void
}

export default function Seat({
  seat,
  selected,
  onClick,
}: SeatProps) {
  const isPremium = seat.category === 'premium'
  const isBlocked = seat.status === 'blocked'

  const seatStyle = selected
    ? 'bg-cine-primary border-cine-primary text-white'
    : isBlocked
      ? 'bg-gray-800 border-gray-700 text-gray-600 cursor-not-allowed'
      : isPremium
        ? 'bg-[#351b27] border-[#512537] text-[#e6a1b5] hover:bg-[#542437] hover:border-cine-primary'
        : 'bg-[#25252d] border-[#303039] text-gray-400 hover:bg-[#34343e] hover:border-gray-500'

  return (
    <button
      type="button"
      disabled={isBlocked}
      onClick={() => onClick(seat)}
      title={`${seat.row}${seat.number} - ${seat.category}`}
      aria-label={`Seat ${seat.row}${seat.number}, ${seat.category}`}
      aria-pressed={selected}
      className={`
        w-[19px] h-[19px] sm:w-[22px] sm:h-[22px]
        rounded-[5px] border
        flex items-center justify-center
        transition-all duration-150
        ${seatStyle}
      `}
    >
      <Armchair size={11} strokeWidth={1.8} />
    </button>
  )
}