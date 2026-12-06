
import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react'

import { useOwnerTheatres } from './hooks/useOwnerTheatres'
import { getTheatreSceneLayout } from './utils/theatreSceneLayout'
import type { Theatre } from './types'

import TheatreScene, {
  type TheatreSceneHandle,
} from './components/TheatreScene'
import ShowcaseNavbar from './components/ShowcaseNavbar'
import TheatreFilters, {
  type TheatreFilterStatus,
} from './components/TheatreFilters'
import TheatreInfoPanel from './components/TheatreInfoPanel'
import SceneControls from './components/SceneControls'
import EmptyTheatreState from './components/EmptyTheatreState'

export default function TheatreShowcase() {
  const {
    theatres,
    profile,
    loading,
    error,
    refreshTheatres,
  } = useOwnerTheatres()

  const sceneRef = useRef<TheatreSceneHandle>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCity, setSelectedCity] = useState('all')
  const [selectedStatus, setSelectedStatus] =
    useState<TheatreFilterStatus>('all')
  const [selectedTheatreId, setSelectedTheatreId] = useState<string | null>(null)

  const positions = useMemo(
    () => getTheatreSceneLayout(theatres),
    [theatres]
  )

  const filteredTheatres = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return theatres.filter((theatre) => {
      const matchesCity =
        selectedCity === 'all' || theatre.city === selectedCity

      const matchesStatus =
        selectedStatus === 'all' ||
        theatre.approval_status === selectedStatus

      const searchableText = [
        theatre.name,
        theatre.city,
        theatre.locality,
        theatre.address,
        theatre.theatre_code,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesSearch = !query || searchableText.includes(query)

      return matchesCity && matchesStatus && matchesSearch
    })
  }, [theatres, selectedCity, selectedStatus, searchTerm])

  const selectedTheatre =
    theatres.find((theatre) => theatre.id === selectedTheatreId) ?? null

  // Keep the selected theatre visible when filters change.
  useEffect(() => {
    if (filteredTheatres.length === 0) {
      setSelectedTheatreId(null)
      return
    }

    const selectionIsVisible = filteredTheatres.some(
      (theatre) => theatre.id === selectedTheatreId
    )

    if (!selectionIsVisible) {
      setSelectedTheatreId(filteredTheatres[0].id)
      sceneRef.current?.focusTheatre(filteredTheatres[0].id)
    }
  }, [filteredTheatres, selectedTheatreId])

  // Focus the first matching theatre when the user searches.
  useEffect(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return

    const match = filteredTheatres[0]
    if (!match) return

    setSelectedTheatreId(match.id)
    sceneRef.current?.focusTheatre(match.id)
  }, [searchTerm, filteredTheatres])

  const handleSelectTheatre = (theatre: Theatre) => {
    setSelectedTheatreId(theatre.id)
    sceneRef.current?.focusTheatre(theatre.id)
  }

  return (
    <main className="relative h-screen min-h-[620px] w-full overflow-hidden bg-[#080F1B] text-white">
      {/* 3D environment */}
      <TheatreScene
        ref={sceneRef}
        theatres={filteredTheatres}
        positions={positions}
        selectedTheatreId={selectedTheatreId}
        onSelectTheatre={handleSelectTheatre}
      />

      {/* Navigation */}
      <ShowcaseNavbar
        theatres={theatres}
        profile={profile}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
      />

      {/* Filters */}
      <TheatreFilters
        theatres={theatres}
        selectedCity={selectedCity}
        onCityChange={setSelectedCity}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      {/* Loading state */}
      {loading && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#080F1B]/75 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <LoaderCircle size={34} className="animate-spin text-[#F50046]" />
            <p className="text-sm text-slate-300">Loading your theatres...</p>
          </div>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#080F1B]/75 px-5 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-rose-400/20 bg-[#111C2C] p-6 text-center shadow-2xl">
            <AlertCircle size={30} className="mx-auto text-rose-400" />

            <h2 className="mt-3 text-lg font-semibold text-white">
              Couldn't load your theatres
            </h2>

            <p className="mt-2 break-words text-sm leading-6 text-slate-400">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void refreshTheatres()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#F50046] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#ff245e]"
            >
              <RefreshCw size={14} />
              Try Again
            </button>
          </div>
        </div>
      )}

      {/* Empty account state */}
      {!loading && !error && theatres.length === 0 && (
        <EmptyTheatreState />
      )}

      {/* No results for active filters */}
      {!loading && !error && theatres.length > 0 && filteredTheatres.length === 0 && (
        <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-white/10 bg-[#0B1320]/90 px-6 py-5 text-center shadow-xl backdrop-blur-xl">
          <p className="text-sm font-semibold text-white">
            No matching theatres
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try changing your search or filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('')
              setSelectedCity('all')
              setSelectedStatus('all')
            }}
            className="mt-3 text-xs font-semibold text-cyan-300 hover:text-cyan-200"
          >
            Clear filters
          </button>
        </div>
      )}

      {/* Selected theatre details */}
      {!loading && !error && filteredTheatres.length > 0 && (
        <TheatreInfoPanel theatre={selectedTheatre} />
      )}

      {/* Scene controls */}
      <SceneControls
        onZoomIn={() => sceneRef.current?.zoomIn()}
        onZoomOut={() => sceneRef.current?.zoomOut()}
        onReset={() => sceneRef.current?.resetView()}
      />

      {/* Result count */}
      {!loading && !error && theatres.length > 0 && (
        <div className="absolute bottom-6 right-[220px] z-10 hidden rounded-full border border-white/10 bg-[#0B1320]/75 px-3 py-2 text-[10px] text-slate-400 backdrop-blur-lg xl:block">
          Showing {filteredTheatres.length} of {theatres.length} theatres
        </div>
      )}
    </main>
  )
}
