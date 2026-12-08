import { useMemo, useState } from 'react'
import {
  AudioLines,
  RotateCcw,
  Armchair,
  Ticket,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

import AuditoriumScene from './AuditoriumScene'
import { useAuditoriums } from './useAuditorium'
import type { Auditorium, AuditoriumFilter } from './types'

import './cinema-lounge.css'

const filters: { id: AuditoriumFilter; label: string }[] = [
  { id: 'all', label: 'All Auditoriums' },
  { id: 'imax', label: 'IMAX Laser' },
  { id: 'dolby', label: 'Dolby Cinema' },
  { id: 'vip', label: 'VIP Suites' },
]

interface Props {
  onViewSeatMap: (auditorium: Auditorium) => void
}

export default function CinemaLounge({ onViewSeatMap }: Props) {
  const {
    auditoriums,
    loading,
    error,
    usingPreviewData,
  } = useAuditoriums()

  const [filter, setFilter] = useState<AuditoriumFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const visibleAuditoriums = useMemo(() => {
    if (filter === 'all') return auditoriums

    return auditoriums.filter((auditorium) => {
      const value = `${auditorium.name} ${auditorium.projection} ${auditorium.soundSystem}`.toLowerCase()

      if (filter === 'imax') return value.includes('imax')
      if (filter === 'dolby') return value.includes('dolby')
      if (filter === 'vip') return value.includes('vip')

      return true
    })
  }, [auditoriums, filter])

  const selectedAuditorium =
    visibleAuditoriums.find((item) => item.id === selectedId) ??
    visibleAuditoriums[0] ??
    null

  function selectAuditorium(auditorium: Auditorium) {
    setSelectedId(auditorium.id)
  }

  if (loading) {
    return (
      <div className="cinema-lounge-state">
        <div className="cinema-loader" />
        <p>Preparing your cinema lounge...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="cinema-lounge-state">
        <p>Unable to load auditoriums.</p>
        <span>{error}</span>
      </div>
    )
  }

  // if (!auditoriums.length) {
  //   return (
  //     <div className="cinema-lounge-state">
  //       <Sparkles size={28} />
  //       <h2>No auditoriums available</h2>
  //       <p>Add a screen to this theatre to start building its cinema lounge.</p>
  //     </div>
  //   )
  // }

  return (
    <section className="cinema-lounge">
      <div className="cinema-lounge-toolbar">
        <div className="cinema-brand">
          <span className="cinema-brand-mark">cine<span>.</span></span>
          <span className="cinema-brand-caption">CINEMA LOUNGE</span>
        </div>

        <div className="cinema-filter-list">
          {filters.map((item) => (
            <button
              key={item.id}
              className={filter === item.id ? 'active' : ''}
              onClick={() => {
                setFilter(item.id)
                setSelectedId(null)
              }}
            >
              {item.label}
              {item.id === 'all' && ` (${auditoriums.length})`}
            </button>
          ))}
        </div>

        <div className="cinema-toolbar-actions">
          <span className="cinema-live-indicator">
            <span /> {usingPreviewData ? 'Preview environment' : 'Live screens'}
          </span>
          <span className="cinema-3d-label">Interactive 3D</span>
        </div>
      </div>

<div className="cinema-scene-wrap">
  {/* Always render the 3D environment */}
  <AuditoriumScene
    auditoriums={visibleAuditoriums}
    selectedId={selectedId}
    onSelect={selectAuditorium}
  />

  {/* Empty-state message appears over the 3D environment */}
  {visibleAuditoriums.length === 0 && (
    <div className="cinema-empty-overlay">
      <h2>
        {auditoriums.length === 0
          ? 'No auditoriums available'
          : 'No matching auditoriums'}
      </h2>

      <p>
        {auditoriums.length === 0
          ? 'Add a screen to this theatre to start building its cinema lounge.'
          : 'Try selecting another format.'}
      </p>
    </div>
  )}

  <div className="cinema-scene-hint">
    <AudioLines size={14} />
    Select an auditorium to explore
  </div>

  <button
    className="cinema-reset-button"
    onClick={() => setSelectedId(null)}
    title="Reset selection"
  >
    <RotateCcw size={16} />
  </button>

  {usingPreviewData && (
    <div className="cinema-preview-notice">
      Preview data · Add real screens to replace these entrances
    </div>
  )}
</div>


      {selectedAuditorium && (
        <div className="cinema-selected-bar">
          <div className="cinema-hall-number">
            <strong>
              {String(
                visibleAuditoriums.findIndex(
                  (item) => item.id === selectedAuditorium.id
                ) + 1
              ).padStart(2, '0')}
            </strong>
            <span>HALL</span>
          </div>

          <div className="cinema-selected-details">
            <h2>{selectedAuditorium.name}</h2>
            <div className="cinema-selected-meta">
              <span>{selectedAuditorium.projection}</span>
              <span>{selectedAuditorium.soundSystem}</span>
              <span>
                {selectedAuditorium.seatCapacity} seats
              </span>
              <span>
                {selectedAuditorium.rowsCount} rows
              </span>
            </div>
            {selectedAuditorium.isPreview && (
              <small>Sample auditorium — not saved in Supabase</small>
            )}
          </div>

          <div className="cinema-seat-capacity">
            <Armchair size={16} />
            <span>{selectedAuditorium.seatCapacity} seats</span>
          </div>

          <button
            className="cinema-seat-map-button"
            onClick={() => onViewSeatMap(selectedAuditorium)}
          >
            <Armchair size={16} />
            View Radial Seat Map
          </button>

          <button
            className="cinema-book-button"
            disabled
            title="Showtime booking will be connected in the scheduling integration"
          >
            <Ticket size={15} />
            Book Showtime
            <ChevronRight size={15} />
          </button>
        </div>
      )}
    </section>
  )
}