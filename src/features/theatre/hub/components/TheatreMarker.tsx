
import { Html } from '@react-three/drei'
import type { Theatre } from '../types'

interface TheatreMarkerProps {
  theatre: Theatre
  selected: boolean
  onSelect: (theatre: Theatre) => void
}

const STATUS_STYLES = {
  approved: {
    label: 'APPROVED',
    color: '#00D6A0',
    background: 'rgba(0, 214, 160, 0.12)',
    border: 'rgba(0, 214, 160, 0.4)',
  },
  pending: {
    label: 'UNDER REVIEW',
    color: '#FFB020',
    background: 'rgba(255, 176, 32, 0.12)',
    border: 'rgba(255, 176, 32, 0.4)',
  },
  rejected: {
    label: 'REJECTED',
    color: '#FF4568',
    background: 'rgba(255, 69, 104, 0.12)',
    border: 'rgba(255, 69, 104, 0.4)',
  },
}

export default function TheatreMarker({
  theatre,
  selected,
  onSelect,
}: TheatreMarkerProps) {
  const status = STATUS_STYLES[theatre.approval_status]

  return (
    <Html
      position={[0, 3.7, 0]}
      center
      distanceFactor={13}
      zIndexRange={[30, 0]}
      style={{ pointerEvents: 'auto' }}
    >
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          onSelect(theatre)
        }}
        className={`
          w-[220px] rounded-2xl border p-3 text-left
          backdrop-blur-xl transition-all duration-200
          ${selected ? 'scale-[1.04] border-white/40 shadow-[0_0_24px_rgba(0,214,255,0.2)]' : 'border-white/15'}
        `}
        style={{ background: 'rgba(9, 17, 30, 0.94)' }}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className="rounded-full border px-2 py-1 text-[9px] font-bold tracking-wide"
            style={{
              color: status.color,
              background: status.background,
              borderColor: status.border,
            }}
          >
            ● {status.label}
          </span>

          <span className="max-w-[80px] truncate text-[9px] text-slate-400">
            ID: {theatre.theatre_code}
          </span>
        </div>

        <p className="truncate text-[12px] font-semibold text-white">
          {theatre.name}
        </p>

        <p className="mt-1 truncate text-[11px] text-slate-400">
          ◉ {theatre.city || theatre.locality || 'Location not provided'}
        </p>

        {theatre.address && (
          <p className="mt-2 line-clamp-1 border-t border-white/10 pt-2 text-[10px] text-slate-400">
            {theatre.address}
          </p>
        )}
      </button>
    </Html>
  )
}
