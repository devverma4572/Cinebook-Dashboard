
import { useState } from 'react'

import CinemaLounge from './cinema-lounge/CinemaLounge'
import ScreensSeatMap from './ScreensSeatMap'
import './cinema-lounge/cinema-lounge.css'
import type { Auditorium } from './cinema-lounge/types'

interface CinemaBrandProps {
  onBack: () => void
}

function CinemaBrand({ onBack }: CinemaBrandProps) {
  return (
    <div className="cinema-lounge-toolbar">
<div className="cinema-brand">
  <span className="cinema-brand-mark">
    cine<span style={{ color: '#ff315f' }}>.</span>
  </span>

  <span className="cinema-brand-caption">
    CINEMA LOUNGE
  </span>
</div>

      <button
        type="button"
        onClick={onBack}
        className="rounded-lg border border-cine-border bg-cine-card px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#292932]"
      >
        ← Back to Cinema Lounge
      </button>
    </div>
  )
}

export default function ScreensSeatLayout() {
  const [showSeatMap, setShowSeatMap] = useState(false)

  const [selectedAuditorium, setSelectedAuditorium] =
    useState<Auditorium | null>(null)

  // Seat editor view
  if (showSeatMap && selectedAuditorium) {
    return (
      <div className="space-y-4">
        {/* Persistent Cinema Lounge branding */}
        <CinemaBrand
          onBack={() => setShowSeatMap(false)}
        />

        {/* Existing seat editor */}
        <ScreensSeatMap auditorium={selectedAuditorium} />
      </div>
    )
  }

  // Cinema Lounge view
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
