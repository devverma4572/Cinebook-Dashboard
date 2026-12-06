import Seat, { type SeatData } from './Seat'

interface SeatGridProps {
  selectedSeats: string[]
  onSeatClick: (seat: SeatData) => void
}

const ROWS = 'ABCDEFGHIJKL'.split('')
const SEATS_PER_ROW = 15

export default function SeatGrid({
  selectedSeats,
  onSeatClick,
}: SeatGridProps) {
  const generateRow = (row: string): SeatData[] => {
    return Array.from({ length: SEATS_PER_ROW }, (_, index) => ({
      id: `${row}${index + 1}`,
      row,
      number: index + 1,
      category: ROWS.indexOf(row) >= 9 ? 'premium' : 'standard',
      status: 'available',
    }))
  }

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[390px]">

        {/* Auditorium screen */}
        <div className="px-10 pt-2 pb-8">
          <div className="h-[4px] w-[75%] mx-auto rounded-full bg-gray-400 shadow-[0_3px_15px_rgba(255,255,255,0.12)]" />

          <p className="text-[8px] text-cine-muted text-center mt-3 tracking-wide">
            SCREEN THIS WAY
          </p>
        </div>

        {/* Seating rows */}
        <div className="space-y-[5px]">
          {ROWS.map((row) => (
            <div
              key={row}
              className="flex items-center justify-center gap-2"
            >
              {/* Row label */}
              <span className="w-4 text-[9px] text-cine-muted text-center">
                {row}
              </span>

              {/* Seats */}
              <div className="flex items-center gap-[4px]">
                {generateRow(row).map((seat) => (
                  <div
                    key={seat.id}
                    className={seat.number === 8 ? 'ml-[13px]' : ''}
                  >
                    <Seat
                      seat={seat}
                      selected={selectedSeats.includes(seat.id)}
                      onClick={onSeatClick}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom row labels */}
        <div className="flex justify-between px-8 mt-3 text-[8px] text-cine-muted">
          <span>FRONT ROW</span>
          <span>BACK ROW</span>
        </div>
      </div>
    </div>
  )
}