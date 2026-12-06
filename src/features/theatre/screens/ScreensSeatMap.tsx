import { useMemo, useState } from 'react'
import {
  Plus,
  ChevronDown,
  Monitor,
  Save,
  Eye,
  Armchair,
} from 'lucide-react'

import SeatGrid from './components/SeatGrid'
import type { SeatData } from './components/Seat'

interface Screen {
  id: number
  name: string
  projection: string
  sound: string
}

const initialScreens: Screen[] = [
  {
    id: 1,
    name: 'Screen 01',
    projection: 'IMAX - 2D / 3D',
    sound: 'Dolby Atmos',
  },
  {
    id: 2,
    name: 'Screen 02',
    projection: '4K - 2D',
    sound: 'Dolby Digital',
  },
]

export default function ScreensSeatLayout() {
  const [screens, setScreens] = useState<Screen[]>(initialScreens)
  const [activeScreenId, setActiveScreenId] = useState(1)
  const [selectedSeats, setSelectedSeats] = useState<string[]>([])
  const [screenName, setScreenName] = useState('Screen 01')
  const [projection, setProjection] = useState('IMAX - 2D / 3D')
  const [sound, setSound] = useState('Dolby Atmos')
  const [previewMode, setPreviewMode] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')

  const activeScreen = screens.find(
    screen => screen.id === activeScreenId
  )

  const totalSeats = 180
  const standardSeats = 135
  const premiumSeats = 45

  const handleScreenChange = (id: number) => {
    const screen = screens.find(item => item.id === id)

    if (!screen) return

    setActiveScreenId(id)
    setScreenName(screen.name)
    setProjection(screen.projection)
    setSound(screen.sound)
    setSelectedSeats([])
    setSaveMessage('')
  }

  const handleSeatClick = (seat: SeatData) => {
    setSelectedSeats(current =>
      current.includes(seat.id)
        ? current.filter(id => id !== seat.id)
        : [...current, seat.id]
    )
  }

  const handleSave = () => {
    setScreens(current =>
      current.map(screen =>
        screen.id === activeScreenId
          ? { ...screen, name: screenName, projection, sound }
          : screen
      )
    )

    setSaveMessage('Settings updated in this session')
  }

const handleAddScreen = () => {
  const nextId = Math.max(0, ...screens.map(s => s.id)) + 1

  const newScreen: Screen = {
    id: nextId,
    name: `Screen ${String(nextId).padStart(2, '0')}`,
    projection: '2D',
    sound: 'Dolby Digital',
  }

  setScreens(current => [...current, newScreen])
  setActiveScreenId(nextId)
  setScreenName(newScreen.name)
  setProjection(newScreen.projection)
  setSound(newScreen.sound)
  setSelectedSeats([])
  setSaveMessage('')
}

  const seatCounts = useMemo(() => ({
    standard: standardSeats,
    premium: premiumSeats,
    selected: selectedSeats.length,
  }), [selectedSeats])

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Screens & Seat Layout
          </h1>

          <p className="text-[11px] text-cine-muted mt-2">
            A better view of every seat.
          </p>
        </div>

        <button
          onClick={handleAddScreen}
          className="flex items-center gap-2 bg-cine-primary hover:bg-[#d90040] rounded-lg px-5 py-2.5 text-[10px] font-semibold transition-colors"
        >
          <Plus size={14} />
          Add screen
        </button>
      </div>

      {/* Screen selector */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:w-[240px]">
          <select
            value={activeScreenId}
            onChange={e => handleScreenChange(Number(e.target.value))}
            className="appearance-none w-full bg-cine-card border border-cine-border rounded-lg px-3 py-2.5 pr-9 text-[10px] outline-none focus:border-cine-primary"
          >
            {screens.map(screen => (
              <option key={screen.id} value={screen.id}>
                {screen.name} · {screen.projection}
              </option>
            ))}
          </select>

          <ChevronDown
            size={13}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
          />
        </div>

        <span className="flex items-center gap-1.5 text-[9px] text-emerald-400 bg-emerald-500/10 rounded-md px-3 py-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          Active
        </span>
      </div>

      {/* Main workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_270px] gap-4">

        {/* Seating layout */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5 min-w-0">

          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-[13px] font-semibold">
                {screenName}
              </h2>

              <p className="text-[9px] text-cine-muted mt-1">
                {totalSeats} seats · 12 rows · 15 seats per row
              </p>
            </div>

            <Monitor size={17} className="text-cine-muted" />
          </div>

          {/* Seat grid */}
          <SeatGrid
            selectedSeats={selectedSeats}
            onSeatClick={handleSeatClick}
          />

          {/* Seat legend */}
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-7">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-[#25252d] border border-gray-600" />
              <span className="text-[9px] text-cine-muted">
                Standard
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-[#351b27] border border-[#512537]" />
              <span className="text-[9px] text-cine-muted">
                Premium
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-sm bg-cine-primary" />
              <span className="text-[9px] text-cine-muted">
                Selected ({seatCounts.selected})
              </span>
            </div>
          </div>

          {/* Bottom actions */}
          <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-cine-border">
            <button
              onClick={() => setPreviewMode(!previewMode)}
              className="flex items-center gap-2 bg-[#25252d] hover:bg-[#303039] border border-cine-border rounded-lg px-5 py-2.5 text-[10px] font-medium transition-colors"
            >
              <Eye size={13} />
              {previewMode ? 'Exit preview' : 'Preview layout'}
            </button>

            <span className="text-[9px] text-cine-muted">
              {selectedSeats.length > 0
                ? `${selectedSeats.length} seats selected`
                : 'Select seats to inspect them'}
            </span>
          </div>
        </div>

        {/* Screen settings */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5 space-y-5 h-fit">

          <h2 className="text-[13px] font-semibold">
            Screen settings
          </h2>

          {/* Screen name */}
          <div className="space-y-2">
            <label className="text-[9px] text-cine-muted">
              Screen name
            </label>

            <input
              value={screenName}
              onChange={e => setScreenName(e.target.value)}
              className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
            />
          </div>

          {/* Projection */}
          <div className="space-y-2">
            <label className="text-[9px] text-cine-muted">
              Projection
            </label>

            <div className="relative">
              <select
                value={projection}
                onChange={e => setProjection(e.target.value)}
                className="appearance-none w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-cine-primary"
              >
                <option>IMAX - 2D / 3D</option>
                <option>4K - 2D</option>
                <option>2D</option>
                <option>3D</option>
              </select>

              <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none" />
            </div>
          </div>

          {/* Sound */}
          <div className="space-y-2">
            <label className="text-[9px] text-cine-muted">
              Sound system
            </label>

            <div className="relative">
              <select
                value={sound}
                onChange={e => setSound(e.target.value)}
                className="appearance-none w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-cine-primary"
              >
                <option>Dolby Atmos</option>
                <option>Dolby Digital</option>
                <option>DTS:X</option>
                <option>Standard Stereo</option>
              </select>

              <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none" />
            </div>
          </div>

          {/* Capacity */}
          <div className="space-y-2">
            <label className="text-[9px] text-cine-muted">
              Seat capacity
            </label>

            <div className="flex items-center justify-between bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5">
              <span className="text-[10px]">
                {totalSeats} seats
              </span>

              <Armchair size={13} className="text-cine-muted" />
            </div>
          </div>

          {/* Categories */}
          <div className="border-t border-cine-border pt-4 space-y-3">
            <h3 className="text-[10px] font-medium">
              Seat categories
            </h3>

            <div className="flex items-center justify-between text-[9px]">
              <span className="text-cine-muted">
                Standard · rows A–I
              </span>
              <span>₹380</span>
            </div>

            <div className="flex items-center justify-between text-[9px]">
              <span className="text-cine-muted">
                Premium · rows J–L
              </span>
              <span>₹550</span>
            </div>
          </div>

          {/* Save */}
          <button
            onClick={handleSave}
            className="w-full flex items-center justify-center gap-2 bg-cine-primary hover:bg-[#d90040] rounded-lg py-3 text-[10px] font-semibold transition-colors"
          >
            <Save size={13} />
            Save settings
          </button>

          {saveMessage && (
            <p className="text-[9px] text-emerald-400 text-center">
              {saveMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}