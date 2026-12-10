
import { useMemo, useState, type FormEvent } from 'react'
import {
  AudioLines,
  RotateCcw,
  Armchair,
  Ticket,
  ChevronRight,
  Plus,
  X,
  Trash2,
  AlertTriangle,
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

const initialForm = {
  name: '',
  projection: '2D',
  soundSystem: 'Standard Stereo',
  seatCapacity: '180',
  rowsCount: '12',
  seatsPerRow: '15',
}

const inputClass =
  'w-full rounded-lg border border-cine-border bg-cine-bg px-3 py-2.5 text-sm text-white outline-none focus:border-[#ff315f]'

export default function CinemaLounge({ onViewSeatMap }: Props) {
  const {
    auditoriums,
    loading,
    error,
    addAuditorium,
    deleteAuditorium,
  } = useAuditoriums()

  const [filter, setFilter] = useState<AuditoriumFilter>('all')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [showAddModal, setShowAddModal] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const visibleAuditoriums = useMemo(() => {
    if (filter === 'all') return auditoriums

    return auditoriums.filter((auditorium) => {
      const value =
        `${auditorium.name} ${auditorium.projection} ${auditorium.soundSystem}`
          .toLowerCase()

      if (filter === 'imax') return value.includes('imax')
      if (filter === 'dolby') return value.includes('dolby')
      if (filter === 'vip') return value.includes('vip')

      return true
    })
  }, [auditoriums, filter])

  const selectedAuditorium =
    visibleAuditoriums.find((item) => item.id === selectedId) ?? null

  function selectAuditorium(auditorium: Auditorium) {
    setSelectedId(auditorium.id)
  }

  function closeModal() {
    if (saving) return

    setShowAddModal(false)
    setForm(initialForm)
    setFormError('')
  }

  async function handleDeleteAuditorium() {
    if (!selectedAuditorium || deleting) return

    setDeleting(true)
    setDeleteError('')

    try {
      await deleteAuditorium(selectedAuditorium.id)
      setSelectedId(null)
      setShowDeleteModal(false)
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : 'Unable to delete this auditorium.'
      )
    } finally {
      setDeleting(false)
    }
  }

  async function handleAddAuditorium(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    if (!form.name.trim()) {
      setFormError('Please enter an auditorium name.')
      return
    }

    const seatCapacity = Number(form.seatCapacity)
    const rowsCount = Number(form.rowsCount)
    const seatsPerRow = Number(form.seatsPerRow)

    if (
      !Number.isInteger(seatCapacity) ||
      !Number.isInteger(rowsCount) ||
      !Number.isInteger(seatsPerRow) ||
      seatCapacity <= 0 ||
      rowsCount <= 0 ||
      seatsPerRow <= 0
    ) {
      setFormError('Enter valid positive numbers for seating details.')
      return
    }

    setSaving(true)

    try {
      const created = await addAuditorium({
        name: form.name.trim(),
        projection: form.projection,
        soundSystem: form.soundSystem,
        seatCapacity,
        rowsCount,
        seatsPerRow,
      })

      setFilter('all')
      setSelectedId(created.id)
      setShowAddModal(false)
      setForm(initialForm)
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : 'Unable to create auditorium.'
      )
    } finally {
      setSaving(false)
    }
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

  return (
    <section className="cinema-lounge">
      <div className="cinema-lounge-toolbar">
        <div className="cinema-brand">
          <span className="cinema-brand-mark">
            cine<span>.</span>
          </span>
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
          <button
            type="button"
            onClick={() => {
              setFormError('')
              setShowAddModal(true)
            }}
            className="flex items-center gap-2 rounded-full bg-[#ff315f] px-4 py-2.5 text-[11px] font-bold text-[#260b14] transition hover:bg-[#ff5278]"
          >
            <Plus size={15} />
            Add Audi
          </button>

          <span className="cinema-live-indicator">
            <span /> Live screens
          </span>

          <span className="cinema-3d-label">Interactive 3D</span>
        </div>
      </div>

      <div className="cinema-scene-wrap">
        <AuditoriumScene
          auditoriums={visibleAuditoriums}
          selectedId={selectedId}
          onSelect={selectAuditorium}
        />

        <div className="cinema-scene-hint">
          <AudioLines size={14} />
          {visibleAuditoriums.length
            ? 'Select an auditorium to explore'
            : 'Add your first auditorium to the cinema lounge'}
        </div>

        <button
          className="cinema-reset-button"
          onClick={() => setSelectedId(null)}
          title="Reset selection"
        >
          <RotateCcw size={16} />
        </button>

        {!auditoriums.length && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="rounded-xl border border-white/10 bg-[#100e15]/80 px-6 py-4 text-center backdrop-blur-sm">
              <h2 className="text-lg font-semibold text-white">
                No auditoriums yet
              </h2>
              <p className="mt-2 text-xs text-gray-400">
                Use Add Audi to create your first auditorium.
              </p>
            </div>
          </div>
        )}
      </div>

      {selectedAuditorium && (
        <div className="cinema-selected-bar">
          <div className="cinema-hall-number">
            <strong>
              {String(
                auditoriums.findIndex(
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
              <span>{selectedAuditorium.seatCapacity} seats</span>
              <span>{selectedAuditorium.rowsCount} rows</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setDeleteError('')
              setShowDeleteModal(true)
            }}
            className="flex items-center justify-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-[11px] font-semibold text-red-400 transition hover:border-red-500/60 hover:bg-red-500/20"
            title={`Delete ${selectedAuditorium.name}`}
          >
            <Trash2 size={15} />
            Delete Audi
          </button>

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

      {showDeleteModal && selectedAuditorium && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) {
              setShowDeleteModal(false)
              setDeleteError('')
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-auditorium-title"
            className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[#19161e] p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-400">
                <AlertTriangle size={20} />
              </div>
              <div>
                <h2 id="delete-auditorium-title" className="text-base font-semibold text-white">
                  Delete {selectedAuditorium.name}?
                </h2>
                <p className="mt-1 text-xs leading-5 text-gray-400">
                  This permanently removes this auditorium from the theatre. Its saved seat layout will also be deleted. This action cannot be undone.
                </p>
              </div>
            </div>

            {deleteError && (
              <p className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                {deleteError}
              </p>
            )}

            <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteError('')
                }}
                disabled={deleting}
                className="rounded-lg border border-white/10 px-4 py-2.5 text-xs font-semibold text-gray-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteAuditorium}
                disabled={deleting}
                className="flex items-center gap-2 rounded-lg bg-[#ff315f] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[#e92350] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 size={14} />
                {deleting ? 'Deleting...' : 'Delete permanently'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal()
          }}
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#19161e] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Add Auditorium
                </h2>
                <p className="mt-1 text-xs text-gray-400">
                  Configure the new auditorium for this theatre.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-gray-400 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddAuditorium} className="space-y-4">
              <div>
                <label className="mb-2 block text-xs text-gray-300">
                  Auditorium name
                </label>
                <input
                  className={inputClass}
                  placeholder="e.g. Audi 01"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs text-gray-300">
                    Projection format
                  </label>
                  <select
                    className={inputClass}
                    value={form.projection}
                    onChange={(e) =>
                      setForm({ ...form, projection: e.target.value })
                    }
                  >
                    <option value="2D">2D</option>
                    <option value="4K 2D">4K 2D</option>
                    <option value="4K 3D">4K 3D</option>
                    <option value="IMAX Laser">IMAX Laser</option>
                    <option value="Dolby Cinema">Dolby Cinema</option>
                    <option value="VIP Suite">VIP Suite</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gray-300">
                    Sound system
                  </label>
                  <select
                    className={inputClass}
                    value={form.soundSystem}
                    onChange={(e) =>
                      setForm({ ...form, soundSystem: e.target.value })
                    }
                  >
                    <option value="Standard Stereo">Standard Stereo</option>
                    <option value="Dolby Atmos">Dolby Atmos</option>
                    <option value="Dolby Digital">Dolby Digital</option>
                    <option value="DTS:X">DTS:X</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-xs text-gray-300">
                    Total seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    className={inputClass}
                    value={form.seatCapacity}
                    onChange={(e) =>
                      setForm({ ...form, seatCapacity: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gray-300">
                    Rows
                  </label>
                  <input
                    type="number"
                    min="1"
                    className={inputClass}
                    value={form.rowsCount}
                    onChange={(e) =>
                      setForm({ ...form, rowsCount: e.target.value })
                    }
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-gray-300">
                    Seats per row
                  </label>
                  <input
                    type="number"
                    min="1"
                    className={inputClass}
                    value={form.seatsPerRow}
                    onChange={(e) =>
                      setForm({ ...form, seatsPerRow: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {formError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-xs text-red-300">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-white/10 px-4 py-2.5 text-xs text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-[#ff315f] px-5 py-2.5 text-xs font-bold text-[#260b14] hover:bg-[#ff5278] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={14} />
                  {saving ? 'Creating...' : 'Create Auditorium'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}
