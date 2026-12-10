
import Seat, {
  type SeatData,
  type SeatCategory,
  type SeatingSection,
} from './Seat'

interface SeatGridProps {
  sections: SeatingSection[]
  categories: SeatCategory[]
  selectedSeats: string[]
  onSeatClick: (seat: SeatData) => void
  previewMode?: boolean
}

export default function SeatGrid({
  sections,
  categories,
  selectedSeats,
  onSeatClick,
  previewMode = false,
}: SeatGridProps) {
  const categoryMap = new Map(
    categories.map(category => [category.id, category])
  )

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-fit px-3">

        {/* Cinema screen */}
        <div className="px-10 pt-4 pb-12">
          <div className="w-[75%] h-[5px] mx-auto rounded-full bg-gradient-to-r from-transparent via-gray-300 to-transparent shadow-[0_3px_18px_rgba(255,255,255,0.2)]" />

          <p className="text-[9px] text-cine-muted text-center mt-4 tracking-[0.3em]">
            SCREEN THIS WAY
          </p>
        </div>

        {/* Seating sections */}
        <div className="space-y-12">
          {sections.map((section, sectionIndex) => (
            <div key={section.id} className="space-y-4">

              <div className="text-center">
                <span className="text-[9px] uppercase tracking-[0.2em] text-cine-muted">
                  {section.name}
                </span>
              </div>

              <div className="space-y-3">
                {section.rows.map(row => (
                  <div
                    key={row.id}
                    className="flex items-center justify-center gap-3"
                  >
                    <span className="w-6 text-[10px] text-cine-muted text-center">
                      {row.label}
                    </span>

                    <div className="flex items-center gap-[5px]">
                      {row.seats.map(seat => {
                        const category = categoryMap.get(seat.categoryId)

                        if (!category) return null

                        return (
                          <div
                            key={seat.id}
                            className={
                              row.aislesAfter.includes(seat.number)
                                ? 'mr-8'
                                : ''
                            }
                          >
                            <Seat
                              seat={seat}
                              category={category}
                              selected={selectedSeats.includes(seat.id)}
                              onClick={previewMode ? () => {} : onSeatClick}
                            />
                          </div>
                        )
                      })}
                    </div>

                    <span className="w-6 text-[10px] text-cine-muted text-center">
                      {row.label}
                    </span>
                  </div>
                ))}
              </div>

              {sectionIndex < sections.length - 1 && (
                <div className="py-5 flex items-center gap-4">
                  <div className="flex-1 h-px bg-cine-border" />
                  <span className="text-[9px] text-cine-muted tracking-widest">
                    WALKWAY
                  </span>
                  <div className="flex-1 h-px bg-cine-border" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex justify-between px-8 mt-8 text-[9px] text-cine-muted">
          <span>FRONT ROW</span>
          <span>BACK ROW</span>
        </div>

      </div>
    </div>
  )
}
