
import { useMemo, useState, type FormEvent } from 'react'
import {
  Plus,
  CalendarDays,
  ChevronDown,
  X,
  Clock,
  Film,
  AlertTriangle,
  CalendarRange,
} from 'lucide-react'

interface Show {
  id: number
  screenId: number
  movie: string
  date: string
  startTime: string
  duration: number
}

interface Screen {
  id: number
  name: string
  format: string
  capacity: number
}

const screens: Screen[] = [
  { id: 1, name: 'Screen 01', format: 'IMAX', capacity: 180 },
  { id: 2, name: 'Screen 02', format: 'Dolby Atmos', capacity: 150 },
  { id: 3, name: 'Screen 03', format: 'Standard', capacity: 120 },
  { id: 4, name: 'Screen 04', format: 'Standard', capacity: 150 },
]

const initialShows: Show[] = [
  { id: 1, screenId: 1, movie: 'Dune: Part Two', date: '2026-11-17', startTime: '10:30', duration: 166 },
  { id: 2, screenId: 1, movie: 'Dune: Part Two', date: '2026-11-17', startTime: '16:45', duration: 166 },
  { id: 3, screenId: 2, movie: 'Interstellar', date: '2026-11-17', startTime: '11:00', duration: 169 },
  { id: 4, screenId: 2, movie: 'Interstellar', date: '2026-11-17', startTime: '17:30', duration: 169 },
  { id: 5, screenId: 3, movie: 'The Batman', date: '2026-11-17', startTime: '12:30', duration: 176 },
  { id: 6, screenId: 3, movie: 'The Batman', date: '2026-11-17', startTime: '18:15', duration: 176 },
  { id: 7, screenId: 4, movie: 'Dune: Part Two', date: '2026-11-17', startTime: '11:15', duration: 166 },
  { id: 8, screenId: 4, movie: 'Interstellar', date: '2026-11-17', startTime: '15:30', duration: 169 },
]

const MOVIES = [
  { title: 'Dune: Part Two', duration: 166 },
  { title: 'Interstellar', duration: 169 },
  { title: 'The Batman', duration: 176 },
  { title: 'Oppenheimer', duration: 180 },
]

const START_HOUR = 10
const END_HOUR = 22
const TURNAROUND_MINUTES = 20

const timeToMinutes = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const minutesToTime = (minutes: number) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`
}

const formatTime = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const displayHours = hours % 12 || 12
  return `${displayHours}:${String(minutes).padStart(2, '0')} ${suffix}`
}

const formatDate = (date: string) => {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

const getEndTime = (show: Show) => {
  return minutesToTime(timeToMinutes(show.startTime) + show.duration)
}

const isOverlapping = (first: Show, second: Show) => {
  if (first.screenId !== second.screenId || first.date !== second.date) {
    return false
  }

  const firstStart = timeToMinutes(first.startTime)
  const firstEnd = firstStart + first.duration
  const secondStart = timeToMinutes(second.startTime)
  const secondEnd = secondStart + second.duration

  return (
    firstStart < secondEnd + TURNAROUND_MINUTES &&
    firstEnd + TURNAROUND_MINUTES > secondStart
  )
}

export default function ShowsScheduling() {
  const [shows, setShows] = useState<Show[]>(initialShows)
  const [selectedDate, setSelectedDate] = useState('2026-11-17')
  const [selectedScreen, setSelectedScreen] = useState('all')

  const [modalOpen, setModalOpen] = useState(false)
  const [weeklyOpen, setWeeklyOpen] = useState(false)

  const [movie, setMovie] = useState(MOVIES[0].title)
  const [screenId, setScreenId] = useState('1')
  const [startTime, setStartTime] = useState('10:00')
  const [duration, setDuration] = useState('166')
  const [formError, setFormError] = useState('')

  const filteredShows = useMemo(() => {
    return shows.filter(show => {
      const matchesDate = show.date === selectedDate
      const matchesScreen =
        selectedScreen === 'all' ||
        show.screenId === Number(selectedScreen)

      return matchesDate && matchesScreen
    })
  }, [shows, selectedDate, selectedScreen])

  const conflictIds = useMemo(() => {
    const conflicts = new Set<number>()

    shows.forEach((show, index) => {
      shows.slice(index + 1).forEach(other => {
        if (isOverlapping(show, other)) {
          conflicts.add(show.id)
          conflicts.add(other.id)
        }
      })
    })

    return conflicts
  }, [shows])

  const weeklyStats = useMemo(() => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(`${selectedDate}T12:00:00`)
      date.setDate(date.getDate() - date.getDay() + 1 + index)

      const dateString = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
      ].join('-')

      return {
        date: dateString,
        day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        number: date.getDate(),
        count: shows.filter(show => show.date === dateString).length,
      }
    })
  }, [selectedDate, shows])

  const openModal = () => {
    setMovie(MOVIES[0].title)
    setScreenId(selectedScreen === 'all' ? '1' : selectedScreen)
    setStartTime('10:00')
    setDuration('166')
    setFormError('')
    setModalOpen(true)
  }

  const handleMovieChange = (value: string) => {
    setMovie(value)
    const selectedMovie = MOVIES.find(item => item.title === value)
    if (selectedMovie) setDuration(String(selectedMovie.duration))
  }

  const handleAddShow = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormError('')

    const newShow: Show = {
      id: Math.max(0, ...shows.map(show => show.id)) + 1,
      screenId: Number(screenId),
      movie,
      date: selectedDate,
      startTime,
      duration: Number(duration),
    }

    const endMinutes = timeToMinutes(startTime) + Number(duration)

    if (
      timeToMinutes(startTime) < START_HOUR * 60 ||
      endMinutes > END_HOUR * 60
    ) {
      setFormError('The show must fit between 10:00 AM and 10:00 PM.')
      return
    }

    const conflict = shows.find(show => isOverlapping(newShow, show))

    if (conflict) {
      const conflictScreen = screens.find(s => s.id === conflict.screenId)
      setFormError(
        `Scheduling conflict on ${conflictScreen?.name}. Allow at least 20 minutes between shows.`
      )
      return
    }

    setShows(current => [...current, newShow])
    setSelectedScreen('all')
    setModalOpen(false)
  }

  const getShowPosition = (show: Show) => {
    const start = timeToMinutes(show.startTime)
    const end = start + show.duration
    const totalMinutes = (END_HOUR - START_HOUR) * 60

    return {
      left: `${((start - START_HOUR * 60) / totalMinutes) * 100}%`,
      width: `${(show.duration / totalMinutes) * 100}%`,
      endTime: minutesToTime(end),
    }
  }

  const timelineHours = [10, 12, 14, 16, 18, 20, 22]

  return (
    <div className="space-y-6">

      {/* Page header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight">
            Shows & Scheduling
          </h1>
          <p className="text-[11px] text-cine-muted mt-2">
            Plan the day. Fill every screen.
          </p>
        </div>

        <button
          onClick={openModal}
          className="flex items-center justify-center gap-2 bg-cine-primary hover:bg-[#d90040] rounded-lg px-5 py-2.5 text-[10px] font-semibold transition-colors"
        >
          <Plus size={13} />
          Schedule show
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">

          <div className="relative">
            <input
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="appearance-none bg-cine-card border border-cine-border rounded-lg px-3 py-2.5 pr-8 text-[10px] text-white outline-none focus:border-cine-primary [color-scheme:dark]"
            />
            <CalendarDays
              size={12}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
            />
          </div>

          <div className="relative">
            <select
              value={selectedScreen}
              onChange={e => setSelectedScreen(e.target.value)}
              className="appearance-none min-w-[150px] bg-cine-card border border-cine-border rounded-lg px-3 py-2.5 pr-8 text-[10px] outline-none focus:border-cine-primary"
            >
              <option value="all">All screens</option>
              {screens.map(screen => (
                <option key={screen.id} value={screen.id}>
                  {screen.name}
                </option>
              ))}
            </select>
            <ChevronDown
              size={12}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cine-muted pointer-events-none"
            />
          </div>
        </div>

        <p className="text-[9px] text-cine-muted">
          Selected shows · {filteredShows.length} scheduled
        </p>
      </div>

      {/* Schedule timeline */}
      <div className="bg-cine-card border border-cine-border rounded-xl p-4 overflow-hidden">

        <div className="overflow-x-auto">
          <div className="min-w-[780px]">

            {/* Timeline header */}
            <div className="flex border-b border-cine-border pb-3">
              <div className="w-[120px] shrink-0 text-[8px] text-cine-muted uppercase pl-1">
                Screen
              </div>

              <div className="relative flex-1 h-5">
                {timelineHours.map(hour => (
                  <span
                    key={hour}
                    className="absolute top-0 text-[8px] text-cine-muted -translate-x-1/2"
                    style={{
                      left: `${((hour - START_HOUR) / (END_HOUR - START_HOUR)) * 100}%`,
                    }}
                  >
                    {formatTime(`${String(hour).padStart(2, '0')}:00`)}
                  </span>
                ))}
              </div>
            </div>

            {/* Screen rows */}
            {screens
              .filter(screen =>
                selectedScreen === 'all' ||
                screen.id === Number(selectedScreen)
              )
              .map(screen => {
                const screenShows = filteredShows
                  .filter(show => show.screenId === screen.id)
                  .sort((a, b) => a.startTime.localeCompare(b.startTime))

                return (
                  <div
                    key={screen.id}
                    className="flex border-b border-cine-border last:border-b-0 min-h-[69px]"
                  >
                    {/* Screen information */}
                    <div className="w-[120px] shrink-0 flex flex-col justify-center pr-2">
                      <span className="text-[10px] font-medium">
                        {screen.name}
                      </span>
                      <span className="text-[8px] text-cine-muted mt-1">
                        {screen.format} · {screen.capacity} seats
                      </span>
                    </div>

                    {/* Timeline */}
                    <div className="relative flex-1 min-h-[69px]">

                      {/* Vertical time guides */}
                      {timelineHours.map(hour => (
                        <div
                          key={hour}
                          className="absolute top-0 bottom-0 border-l border-cine-border/50"
                          style={{
                            left: `${((hour - START_HOUR) / (END_HOUR - START_HOUR)) * 100}%`,
                          }}
                        />
                      ))}

                      {/* Show cards */}
                      {screenShows.map(show => {
                        const position = getShowPosition(show)
                        const hasConflict = conflictIds.has(show.id)

                        return (
                          <div
                            key={show.id}
                            title={`${show.movie} · ${formatTime(show.startTime)} – ${formatTime(position.endTime)}`}
                            className={`absolute top-1/2 -translate-y-1/2 h-[53px] rounded-lg border px-2 py-2 overflow-hidden transition-colors ${
                              hasConflict
                                ? 'bg-red-950/50 border-red-500/50'
                                : 'bg-[#222229] border-cine-border hover:border-cine-primary/60'
                            }`}
                            style={{
                              left: position.left,
                              width: position.width,
                              minWidth: '100px',
                            }}
                          >
                            <div className="flex items-center gap-1">
                              <Film
                                size={10}
                                className="text-cine-muted shrink-0"
                              />
                              <p className="text-[9px] font-medium truncate">
                                {show.movie}
                              </p>
                            </div>

                            <p className="text-[8px] text-cine-muted mt-1 truncate">
                              {formatTime(show.startTime)} – {formatTime(position.endTime)}
                            </p>

                            {hasConflict && (
                              <AlertTriangle
                                size={10}
                                className="absolute right-1 top-1 text-red-400"
                              />
                            )}
                          </div>
                        )
                      })}

                      {screenShows.length === 0 && (
                        <p className="absolute inset-0 flex items-center justify-center text-[9px] text-cine-muted">
                          No shows scheduled
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
          </div>
        </div>

        {filteredShows.length === 0 && (
          <div className="py-8 text-center">
            <CalendarDays size={22} className="mx-auto text-cine-muted mb-2" />
            <p className="text-[11px] font-medium">No shows scheduled</p>
            <p className="text-[9px] text-cine-muted mt-1">
              Try another date or schedule a new show.
            </p>
          </div>
        )}
      </div>

      {/* Weekly schedule section */}
      <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5">
        <div className="flex flex-wrap justify-between items-center gap-4">
          <div>
            <h3 className="text-[11px] font-semibold">
              A little room between the credits
            </h3>
            <p className="text-[9px] text-cine-muted mt-2">
              A 20-minute turnaround is included between shows.
              Conflicts are flagged before publishing.
            </p>
          </div>

          <button
            onClick={() => setWeeklyOpen(!weeklyOpen)}
            className="flex items-center gap-2 bg-[#222229] hover:bg-[#303039] border border-cine-border rounded-lg px-5 py-2.5 text-[9px] font-medium transition-colors"
          >
            <CalendarRange size={13} />
            {weeklyOpen ? 'Hide weekly schedule' : 'View weekly schedule'}
          </button>
        </div>

        {weeklyOpen && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mt-5 pt-4 border-t border-cine-border">
            {weeklyStats.map(day => (
              <button
                key={day.date}
                onClick={() => setSelectedDate(day.date)}
                className={`rounded-lg border p-3 text-left transition-colors ${
                  selectedDate === day.date
                    ? 'border-cine-primary bg-cine-primary/10'
                    : 'border-cine-border bg-[#222229] hover:border-gray-500'
                }`}
              >
                <p className="text-[9px] text-cine-muted">{day.day}</p>
                <p className="text-sm font-semibold mt-1">{day.number}</p>
                <p className="text-[8px] text-cine-muted mt-2">
                  {day.count} shows
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Schedule show modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setModalOpen(false)
          }}
        >
          <div className="w-full max-w-[430px] bg-cine-card border border-cine-border rounded-xl p-5 shadow-2xl">

            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="text-[14px] font-semibold">
                  Schedule a show
                </h2>
                <p className="text-[9px] text-cine-muted mt-1">
                  Add a movie screening to your theatre.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="text-cine-muted hover:text-white"
                aria-label="Close modal"
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleAddShow} className="space-y-4">

              <div className="space-y-2">
                <label className="text-[9px] text-cine-muted">
                  Movie
                </label>
                <select
                  value={movie}
                  onChange={e => handleMovieChange(e.target.value)}
                  className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
                >
                  {MOVIES.map(item => (
                    <option key={item.title} value={item.title}>
                      {item.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] text-cine-muted">
                  Screen
                </label>
                <select
                  value={screenId}
                  onChange={e => setScreenId(e.target.value)}
                  className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
                >
                  {screens.map(screen => (
                    <option key={screen.id} value={screen.id}>
                      {screen.name} · {screen.format}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] text-cine-muted">
                  Show date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={e => setSelectedDate(e.target.value)}
                  required
                  className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary [color-scheme:dark]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-[9px] text-cine-muted">
                    Start time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    required
                    className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary [color-scheme:dark]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] text-cine-muted">
                    Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="720"
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                    required
                    className="w-full bg-[#222229] border border-cine-border rounded-lg px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 text-[9px] text-cine-muted bg-[#222229] rounded-lg p-3">
                <Clock size={13} />
                <span>
                  End time: {
                    startTime && Number(duration) > 0
                      ? formatTime(minutesToTime(timeToMinutes(startTime) + Number(duration)))
                      : '--:--'
                  }
                  {' · '}20-minute turnaround required
                </span>
              </div>

              {formError && (
                <div className="flex items-start gap-2 bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-[9px] text-red-400">
                  <AlertTriangle size={13} className="shrink-0" />
                  {formError}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 border border-cine-border rounded-lg py-2.5 text-[10px] hover:bg-[#303039]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="flex-1 bg-cine-primary hover:bg-[#d90040] rounded-lg py-2.5 text-[10px] font-semibold"
                >
                  Add show
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
