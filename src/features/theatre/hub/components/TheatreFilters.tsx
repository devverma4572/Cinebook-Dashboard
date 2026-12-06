
import type { Theatre } from '../types'

export type TheatreFilterStatus = 'all' | 'approved' | 'pending' | 'rejected'

interface TheatreFiltersProps {
  theatres: Theatre[]
  selectedCity: string
  onCityChange: (city: string) => void
  selectedStatus: TheatreFilterStatus
  onStatusChange: (status: TheatreFilterStatus) => void
}

export default function TheatreFilters({
  theatres,
  selectedCity,
  onCityChange,
  selectedStatus,
  onStatusChange,
}: TheatreFiltersProps) {
  const cities = Array.from(
    new Set(theatres.map((theatre) => theatre.city?.trim()).filter(Boolean))
  ) as string[]

  const statusOptions: {
    value: TheatreFilterStatus
    label: string
    dot?: string
  }[] = [
    { value: 'approved', label: 'Approved', dot: 'bg-emerald-400' },
    { value: 'pending', label: 'Under Review', dot: 'bg-amber-400' },
    { value: 'rejected', label: 'Rejected', dot: 'bg-rose-400' },
  ]

  const filterClass = (active: boolean) =>
    `whitespace-nowrap rounded-full border px-4 py-2 text-[11px] font-medium transition ${
      active
        ? 'border-white bg-white text-[#101827] shadow-lg'
        : 'border-white/10 bg-[#0B1321]/75 text-slate-400 hover:border-white/25 hover:text-white'
    }`

  return (
    <div className="absolute left-1/2 top-[116px] z-20 flex w-[calc(100%-2rem)] max-w-[920px] -translate-x-1/2 items-center justify-center gap-2 overflow-x-auto pb-2">
      <span className="hidden shrink-0 pr-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500 sm:block">
        Filter:
      </span>

      <button
        type="button"
        onClick={() => {
          onCityChange('all')
          onStatusChange('all')
        }}
        className={filterClass(selectedCity === 'all' && selectedStatus === 'all')}
      >
        All Theatres ({theatres.length})
      </button>

      {cities.map((city) => (
        <button
          type="button"
          key={city}
          onClick={() => onCityChange(selectedCity === city ? 'all' : city)}
          className={filterClass(selectedCity === city)}
        >
          {city}
        </button>
      ))}

      {statusOptions.map((option) => (
        <button
          type="button"
          key={option.value}
          onClick={() =>
            onStatusChange(
              selectedStatus === option.value ? 'all' : option.value
            )
          }
          className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-[11px] transition ${
            selectedStatus === option.value
              ? 'border-white/30 bg-white/10 text-white'
              : 'border-white/10 bg-[#0B1321]/75 text-slate-400 hover:border-white/25 hover:text-white'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${option.dot}`} />
          {option.label}
        </button>
      ))}
    </div>
  )
}
