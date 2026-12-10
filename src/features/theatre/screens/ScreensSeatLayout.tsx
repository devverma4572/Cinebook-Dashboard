
import { useState } from 'react'

import CinemaLounge from './cinema-lounge/CinemaLounge'
import ScreensSeatMap from './ScreensSeatMap'

import type { Auditorium } from './cinema-lounge/types'

export default function ScreensSeatLayout() {
  const [showSeatMap, setShowSeatMap] = useState(false)

  const [selectedAuditorium, setSelectedAuditorium] =
    useState<Auditorium | null>(null)

  if (showSeatMap && selectedAuditorium) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">
              {selectedAuditorium.name}
            </h2>

            <p className="text-[10px] text-cine-muted">
              Configure the seating layout for this auditorium.
            </p>
          </div>

          <button
            onClick={() => setShowSeatMap(false)}
            className="rounded-lg border border-cine-border bg-cine-card px-4 py-2 text-xs"
          >
            ← Back to Cinema Lounge
          </button>
        </div>

        <ScreensSeatMap auditorium={selectedAuditorium} />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight">
          Screens & Seat Layout
        </h1>

        <p className="mt-2 text-[11px] text-cine-muted">
          Explore your auditoriums in an immersive 3D cinema environment.
        </p>
      </div>

      <CinemaLounge
        onViewSeatMap={(auditorium) => {
          setSelectedAuditorium(auditorium)
          setShowSeatMap(true)
        }}
      />
    </div>
  )
}
