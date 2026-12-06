
import {
  Ticket,
  ChartColumnIncreasing,
  CalendarDays,
  Monitor,
} from 'lucide-react'

const stats = [
  {
    title: 'Daily bookings',
    value: '486',
    change: '+12.4%',
    comparison: 'vs yesterday',
    icon: Ticket,
    positive: true,
  },
  {
    title: "Today's revenue",
    value: '₹2,32,560',
    change: '+11.8%',
    comparison: 'vs last Tuesday',
    icon: ChartColumnIncreasing,
    positive: true,
  },
  {
    title: 'Scheduled shows',
    value: '18',
    change: '4 screens',
    comparison: 'operating today',
    icon: CalendarDays,
    positive: true,
  },
  {
    title: 'Overall occupancy',
    value: '68%',
    change: '+8.2 pts',
    comparison: 'vs yesterday',
    icon: Monitor,
    positive: true,
  },
]

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

      {stats.map((stat) => {
        const Icon = stat.icon

        return (
          <div
            key={stat.title}
            className="bg-cine-card border border-cine-border rounded-xl p-4 hover:border-[#41414b] transition-colors"
          >
            <div className="flex justify-between items-center">
              <p className="text-[11px] text-cine-muted">
                {stat.title}
              </p>

              <Icon size={17} className="text-cine-muted" strokeWidth={1.5} />
            </div>

            <h2 className="text-[22px] font-bold mt-3 tracking-tight">
              {stat.value}
            </h2>

            <div className="flex items-center gap-3 mt-2">
              <span className="text-[9px] text-cine-success">
                {stat.change}
              </span>

              <span className="text-[9px] text-cine-muted">
                {stat.comparison}
              </span>
            </div>
          </div>
        )
      })}

    </div>
  )
}
