
import type { SeatCategory } from './Seat'

interface Props {
  categories: SeatCategory[]
  selectedCount: number
}

export default function SeatLegend({
  categories,
  selectedCount,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 mt-7">

      {categories.map(category => (
        <div
          key={category.id}
          className="flex items-center gap-2"
        >
          <span
            className="w-3 h-3 rounded-[4px] border border-white/20"
            style={{ backgroundColor: category.color }}
          />

          <span className="text-[10px] text-cine-muted">
            {category.name}
          </span>
        </div>
      ))}

      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-[4px] bg-gray-700 border border-gray-500" />
        <span className="text-[10px] text-cine-muted">
          Blocked
        </span>
      </div>

      <div className="flex items-center gap-2">
        <span className="w-3 h-3 rounded-[4px] bg-cine-primary" />
        <span className="text-[10px] text-cine-muted">
          Selected ({selectedCount})
        </span>
      </div>

    </div>
  )
}
