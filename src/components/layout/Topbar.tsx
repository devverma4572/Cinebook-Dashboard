
import { useState } from 'react'
import {
  Search,
  Bell,
  ChevronDown,
  Check,
  Building2,
} from 'lucide-react'

import { useTheatre } from '../../contexts/TheatreContext'

export default function Topbar() {
  const {
    theatres,
    selectedTheatre,
    loading,
    error,
    selectTheatre,
  } = useTheatre()

  const [dropdownOpen, setDropdownOpen] = useState(false)

  const theatreLocation = (city?: string | null, locality?: string | null) =>
    [locality, city].filter(Boolean).join(', ')

  return (
    <header className="h-[76px] border-b border-cine-border bg-cine-bg flex items-center justify-between px-6 md:px-8 shrink-0">

      {/* Theatre selector */}
      <div className="flex items-center gap-5">
        <span className="text-[10px] text-cine-muted hidden sm:block">
          Theatre workspace
        </span>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((open) => !open)}
            disabled={loading || theatres.length === 0}
            className="bg-cine-card border border-cine-border rounded-lg px-4 py-2.5 flex items-center justify-between gap-8 min-w-[210px] hover:border-[#454550] transition-colors disabled:opacity-60"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Building2
                size={15}
                className="text-cine-muted shrink-0"
              />

              <div className="text-left min-w-0">
                <p className="text-[11px] font-medium truncate">
                  {loading
                    ? 'Loading theatres...'
                    : selectedTheatre?.name ?? 'No theatre available'}
                </p>

                {selectedTheatre && (
                  <p className="text-[9px] text-cine-muted truncate">
                    {theatreLocation(
                      selectedTheatre.city,
                      selectedTheatre.locality
                    )}
                  </p>
                )}
              </div>
            </div>

            <ChevronDown
              size={14}
              className={`text-cine-muted transition-transform ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute left-0 top-full mt-2 w-[260px] bg-cine-card border border-cine-border rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-cine-border">
                <p className="text-[10px] text-cine-muted uppercase tracking-wider">
                  Switch theatre
                </p>
              </div>

              <div className="p-1.5">
                {theatres.map((theatre) => {
                  const isSelected =
                    selectedTheatre?.id === theatre.id

                  return (
                    <button
                      key={theatre.id}
                      type="button"
                      onClick={() => {
                        selectTheatre(theatre.id)
                        setDropdownOpen(false)
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-3 rounded-lg text-left hover:bg-white/5 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium truncate">
                          {theatre.name}
                        </p>

                        <p className="text-[9px] text-cine-muted mt-1">
                          {theatreLocation(
                            theatre.city,
                            theatre.locality
                          ) || 'Location not provided'}
                        </p>
                      </div>

                      {isSelected && (
                        <Check
                          size={15}
                          className="text-cine-primary shrink-0"
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {error && (
            <p className="absolute top-full left-0 mt-1 text-[9px] text-red-400 whitespace-nowrap">
              Could not load theatres
            </p>
          )}
        </div>
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-5">

        <div className="relative hidden md:block">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-cine-muted"
          />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-[190px] lg:w-[240px] bg-cine-card border border-cine-border rounded-lg pl-9 pr-3 py-2.5 text-[11px] outline-none focus:border-cine-primary placeholder:text-cine-muted"
          />
        </div>

        <button
          aria-label="Notifications"
          className="text-cine-muted hover:text-white transition-colors"
        >
          <Bell size={17} strokeWidth={1.7} />
        </button>

        <button className="flex items-center gap-2 text-[11px] font-medium">
          AM
        </button>

      </div>
    </header>
  )
}
