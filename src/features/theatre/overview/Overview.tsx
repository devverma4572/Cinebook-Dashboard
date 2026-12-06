
import { CalendarDays, Plus } from 'lucide-react'

import StatsCards from './StatsCards'
import RevenueChart from './RevenueChart'
import OccupancyChart from './OccupancyChart'
import TodaysShows from './TodaysShows'

export default function Overview() {
  return (
    <div className="space-y-7">

      {/* Heading */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Overview
          </h1>

          <p className="text-[11px] text-cine-muted mt-2">
            Your theatre at a glance. Let's make it a full house.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-cine-card border border-cine-border rounded-lg px-4 py-2.5 flex items-center gap-2 text-[11px]">
            <CalendarDays size={14} className="text-cine-muted" />
            17 Nov 2026
          </div>

          <button className="bg-cine-primary hover:bg-[#d90040] rounded-lg px-4 py-2.5 flex items-center gap-2 text-[11px] font-semibold">
            <Plus size={14} />
            Schedule show
          </button>
        </div>
      </div>

      {/* Statistics */}
      <StatsCards />

      {/* Analytics */}
      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-4">
        <RevenueChart />
        <OccupancyChart />
      </div>

      {/* Shows */}
      <TodaysShows />

    </div>
  )
}
