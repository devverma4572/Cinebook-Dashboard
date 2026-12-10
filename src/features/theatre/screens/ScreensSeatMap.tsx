
import { useEffect, useMemo, useState } from 'react'
import {
  Eye,
  EyeOff,
  Armchair,
  Users,
} from 'lucide-react'

import SeatGrid from './components/SeatGrid'
import SeatLegend from './components/SeatLegend'
import ScreenSettings from './components/ScreenSettings'
import SeatCategoryManager from './components/SeatCategoryManager'
import SeatingSectionEditor from './components/SeatingSectionEditor'

import type {
  SeatData,
  SeatCategory,
  SeatStatus,
  SeatRow,
  SeatingSection,
} from './components/Seat'

import type { Auditorium } from './cinema-lounge/types'

interface Props {
  auditorium: Auditorium
}

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

function getRowLabel(index: number): string {
  let label = ''
  let number = index + 1

  while (number > 0) {
    number--
    label = String.fromCharCode(65 + (number % 26)) + label
    number = Math.floor(number / 26)
  }

  return label
}

// Find an unused row label across all sections.
function getNextRowLabel(sections: SeatingSection[]) {
  const existing = new Set(
    sections.flatMap(section =>
      section.rows.map(row => row.label)
    )
  )

  let index = 0

  while (existing.has(getRowLabel(index))) {
    index++
  }

  return getRowLabel(index)
}

// Create a new row with unique seat IDs.
function createRow(
  label: string,
  count: number,
  categoryId: string,
  price: number
): SeatRow {
  return {
    id: createId('row'),
    label,
    categoryId,
    aislesAfter: [],

    seats: Array.from({ length: count }, (_, index) => ({
      id: createId('seat'),
      row: label,
      number: index + 1,
      categoryId,
      status: 'available' as SeatStatus,
      price,
      categoryOverride: false,
      priceOverride: false,
    })),
  }
}

// Create the initial auditorium seating section.
function createInitialSections(
  rowsCount: number,
  seatsPerRow: number,
  category: SeatCategory
): SeatingSection[] {
  return [
    {
      id: createId('section'),
      name: 'Main Seating',

      rows: Array.from(
        { length: rowsCount },
        (_, index) =>
          createRow(
            getRowLabel(index),
            seatsPerRow,
            category.id,
            category.price
          )
      ),
    },
  ]
}

export default function ScreensSeatMap({
  auditorium,
}: Props) {
  // Initial category.
  const [categories, setCategories] = useState<SeatCategory[]>([
    {
      id: 'cat-general',
      name: 'General',
      price: 250,
      color: '#754052',
    },
  ])

  // Seating configuration.
  const [sections, setSections] = useState<SeatingSection[]>([])

  // Selection and preview.
  const [selectedSeatIds, setSelectedSeatIds] = useState<string[]>([])
  const [previewMode, setPreviewMode] = useState(false)

  // Settings tabs.
  const [activeTab, setActiveTab] = useState<
    'structure' | 'categories'
  >('structure')

  // Initialize when the selected auditorium changes.
  useEffect(() => {
    const initialCategory: SeatCategory = {
      id: 'cat-general',
      name: 'General',
      price: 250,
      color: '#754052',
    }

    const rows = Math.min(
      50,
      Math.max(1, auditorium.rowsCount || 8)
    )

    const seats = Math.min(
      40,
      Math.max(1, auditorium.seatsPerRow || 12)
    )

    setCategories([initialCategory])

    setSections(
      createInitialSections(rows, seats, initialCategory)
    )

    setSelectedSeatIds([])
    setPreviewMode(false)
    setActiveTab('structure')

  }, [
    auditorium.id,
    auditorium.rowsCount,
    auditorium.seatsPerRow,
  ])

  // All seats across every section.
  const allSeats = useMemo(
    () =>
      sections.flatMap(section =>
        section.rows.flatMap(row => row.seats)
      ),
    [sections]
  )

  // Selected seat objects.
  const selectedSeats = useMemo(
    () =>
      allSeats.filter(seat =>
        selectedSeatIds.includes(seat.id)
      ),
    [allSeats, selectedSeatIds]
  )

  // Seat statistics.
  const stats = useMemo(
    () => ({
      total: allSeats.length,

      available: allSeats.filter(
        seat => seat.status === 'available'
      ).length,

      blocked: allSeats.filter(
        seat => seat.status === 'blocked'
      ).length,

      selected: selectedSeats.length,
    }),
    [allSeats, selectedSeats]
  )

  // Common section update helper.
  const updateSection = (
    sectionId: string,
    updater: (section: SeatingSection) => SeatingSection
  ) => {
    setSections(current =>
      current.map(section =>
        section.id === sectionId
          ? updater(section)
          : section
      )
    )
  }

  // Add a new seating section.
  const handleAddSection = () => {
    const category = categories[0]

    if (!category) return

    const label = getNextRowLabel(sections)

    const newSection: SeatingSection = {
      id: createId('section'),
      name: `Section ${sections.length + 1}`,

      rows: [
        createRow(
          label,
          12,
          category.id,
          category.price
        ),
      ],
    }

    setSections(current => [...current, newSection])
  }

  // Rename a section.
  const handleRenameSection = (
    id: string,
    name: string
  ) => {
    updateSection(id, section => ({
      ...section,
      name,
    }))
  }

  // Remove a section.
  const handleRemoveSection = (id: string) => {
    const section = sections.find(
      item => item.id === id
    )

    if (!section || sections.length <= 1) return

    const removedIds = section.rows.flatMap(row =>
      row.seats.map(seat => seat.id)
    )

    setSections(current =>
      current.filter(item => item.id !== id)
    )

    setSelectedSeatIds(current =>
      current.filter(seatId =>
        !removedIds.includes(seatId)
      )
    )
  }

  // Add a row to a section.
  const handleAddRow = (sectionId: string) => {
    const category = categories[0]

    if (!category) return

    const label = getNextRowLabel(sections)

    updateSection(sectionId, section => {
      const previousCount =
        section.rows[section.rows.length - 1]?.seats.length ?? 12

      return {
        ...section,

        rows: [
          ...section.rows,

          createRow(
            label,
            previousCount,
            category.id,
            category.price
          ),
        ],
      }
    })
  }

  // Remove a row.
  const handleRemoveRow = (
    sectionId: string,
    rowId: string
  ) => {
    const section = sections.find(
      item => item.id === sectionId
    )

    if (!section || section.rows.length <= 1) return

    const removedRow = section.rows.find(
      row => row.id === rowId
    )

    if (!removedRow) return

    const removedIds = removedRow.seats.map(
      seat => seat.id
    )

    updateSection(sectionId, section => ({
      ...section,

      rows: section.rows.filter(
        row => row.id !== rowId
      ),
    }))

    setSelectedSeatIds(current =>
      current.filter(id =>
        !removedIds.includes(id)
      )
    )
  }

  // Change the number of seats in an individual row.
  const handleSeatCountChange = (
    sectionId: string,
    rowId: string,
    count: number
  ) => {
    const safeCount = Math.min(
      40,
      Math.max(1, Math.floor(count || 1))
    )

    const section = sections.find(
      item => item.id === sectionId
    )

    const row = section?.rows.find(
      item => item.id === rowId
    )

    if (!row) return

    const category = categories.find(
      item => item.id === row.categoryId
    )

    const existingMap = new Map(
      row.seats.map(seat => [
        seat.number,
        seat,
      ])
    )

    const newSeats: SeatData[] = Array.from(
      { length: safeCount },
      (_, index) => {
        const number = index + 1

        const existing = existingMap.get(number)

        if (existing) {
          return existing
        }

        return {
          id: createId('seat'),
          row: row.label,
          number,
          categoryId: row.categoryId,
          status: 'available',
          price: category?.price ?? 250,
          categoryOverride: false,
          priceOverride: false,
        }
      }
    )

    // Identify seats removed from this row.
    const retainedIds = new Set(
      newSeats.map(seat => seat.id)
    )

    const removedIds = row.seats
      .filter(seat => !retainedIds.has(seat.id))
      .map(seat => seat.id)

    updateSection(sectionId, section => ({
      ...section,

      rows: section.rows.map(item =>
        item.id === rowId
          ? {
              ...item,
              seats: newSeats,
            }
          : item
      ),
    }))

    setSelectedSeatIds(current =>
      current.filter(id =>
        !removedIds.includes(id)
      )
    )
  }

  // Add or remove a vertical aisle.
  const handleToggleAisle = (
    sectionId: string,
    rowId: string,
    position: number
  ) => {
    updateSection(sectionId, section => ({
      ...section,

      rows: section.rows.map(row => {
        if (row.id !== rowId) return row

        const exists = row.aislesAfter.includes(position)

        return {
          ...row,

          aislesAfter: exists
            ? row.aislesAfter.filter(
                item => item !== position
              )
            : [
                ...row.aislesAfter,
                position,
              ].sort((a, b) => a - b),
        }
      }),
    }))
  }

  // Change default category of an entire row.
  // Individual category and price overrides are preserved.
  const handleRowCategoryChange = (
    sectionId: string,
    rowId: string,
    categoryId: string
  ) => {
    const category = categories.find(
      item => item.id === categoryId
    )

    if (!category) return

    updateSection(sectionId, section => ({
      ...section,

      rows: section.rows.map(row => {
        if (row.id !== rowId) return row

        return {
          ...row,

          categoryId,

          seats: row.seats.map(seat => ({
            ...seat,

            categoryId: seat.categoryOverride
              ? seat.categoryId
              : categoryId,

            price: seat.priceOverride
              ? seat.price
              : category.price,
          })),
        }
      }),
    }))
  }

  // Select or deselect seats.
  const handleSeatClick = (seat: SeatData) => {
    if (previewMode) return

    setSelectedSeatIds(current =>
      current.includes(seat.id)
        ? current.filter(id => id !== seat.id)
        : [...current, seat.id]
    )
  }

  // Apply custom properties to selected seats.
  const handleApplyToSelected = (
    categoryId: string,
    status: SeatStatus,
    price: number
  ) => {
    if (
      !categoryId ||
      !Number.isFinite(price) ||
      price < 0
    ) return

    setSections(current =>
      current.map(section => ({
        ...section,

        rows: section.rows.map(row => ({
          ...row,

          seats: row.seats.map(seat =>
            selectedSeatIds.includes(seat.id)
              ? {
                  ...seat,
                  categoryId,
                  status,
                  price,
                  categoryOverride: true,
                  priceOverride: true,
                }
              : seat
          ),
        })),
      }))
    )

    setSelectedSeatIds([])
  }

  // Add a custom category.
  const handleAddCategory = (
    data: Omit<SeatCategory, 'id'>
  ) => {
    setCategories(current => [
      ...current,

      {
        ...data,
        id: createId('category'),
      },
    ])
  }

  // Update an existing category.
  // Seats using the category without a price override
  // receive the updated default price.
  const handleUpdateCategory = (
    updated: SeatCategory
  ) => {
    setCategories(current =>
      current.map(category =>
        category.id === updated.id
          ? updated
          : category
      )
    )

    setSections(current =>
      current.map(section => ({
        ...section,

        rows: section.rows.map(row => ({
          ...row,

          seats: row.seats.map(seat =>
            seat.categoryId === updated.id &&
            !seat.priceOverride
              ? {
                  ...seat,
                  price: updated.price,
                }
              : seat
          ),
        })),
      }))
    )
  }

  // Delete a category only when no seat uses it.
  const handleDeleteCategory = (id: string) => {
    const inUse = allSeats.some(
      seat => seat.categoryId === id
    )

    if (inUse || categories.length <= 1) return

    setCategories(current =>
      current.filter(category =>
        category.id !== id
      )
    )
  }

  return (
    <div className="space-y-5">

      {/* Editor header */}
      <div className="flex flex-wrap justify-between items-center gap-3">

        <div>
          <h2 className="text-[14px] font-semibold">
            {auditorium.name} · Seat Editor
          </h2>

          <p className="text-[10px] text-cine-muted mt-1">
            Design and customize your auditorium seating arrangement.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setPreviewMode(current => !current)
            setSelectedSeatIds([])
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cine-primary hover:bg-[#d90040] text-[10px] font-semibold"
        >
          {previewMode ? (
            <EyeOff size={13} />
          ) : (
            <Eye size={13} />
          )}

          {previewMode ? 'Exit preview' : 'Preview layout'}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">

        {[
          {
            label: 'Total seats',
            value: stats.total,
            icon: Armchair,
          },
          {
            label: 'Available',
            value: stats.available,
            icon: Users,
          },
          {
            label: 'Blocked',
            value: stats.blocked,
            icon: Armchair,
          },
          {
            label: 'Selected',
            value: stats.selected,
            icon: Users,
          },
        ].map(item => (
          <div
            key={item.label}
            className="bg-cine-card border border-cine-border rounded-lg p-3"
          >
            <div className="flex items-center gap-2 text-cine-muted">
              <item.icon size={13} />
              <span className="text-[9px]">
                {item.label}
              </span>
            </div>

            <p className="text-xl font-semibold mt-2">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* Main workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px] gap-4">

        {/* Seat visualization */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-6 min-w-0">

          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-[12px] font-semibold">
                Seating arrangement
              </h3>

              <p className="text-[9px] text-cine-muted mt-1">
                {sections.length} sections · {stats.total} seats
              </p>
            </div>

            {previewMode && (
              <span className="text-[9px] text-emerald-400">
                Preview mode
              </span>
            )}
          </div>

          <SeatGrid
            sections={sections}
            categories={categories}
            selectedSeats={selectedSeatIds}
            onSeatClick={handleSeatClick}
            previewMode={previewMode}
          />

          <SeatLegend
            categories={categories}
            selectedCount={selectedSeatIds.length}
          />

          <div className="mt-6 pt-4 border-t border-cine-border">
            <p className="text-[9px] text-cine-muted text-center">
              {previewMode
                ? 'Previewing auditorium layout.'
                : 'Select seats to modify their individual properties.'}
            </p>
          </div>
        </div>

        {/* Configuration panel */}
        <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5 h-fit space-y-5">

          {/* Tabs */}
          <div className="flex gap-2">

            <button
              type="button"
              onClick={() => setActiveTab('structure')}
              className={`flex-1 py-2.5 rounded-lg text-[10px] font-medium ${
                activeTab === 'structure'
                  ? 'bg-cine-primary text-white'
                  : 'bg-[#222229] text-cine-muted'
              }`}
            >
              Structure
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('categories')}
              className={`flex-1 py-2.5 rounded-lg text-[10px] font-medium ${
                activeTab === 'categories'
                  ? 'bg-cine-primary text-white'
                  : 'bg-[#222229] text-cine-muted'
              }`}
            >
              Categories
            </button>

          </div>

          {activeTab === 'structure' ? (
            <>
              <SeatingSectionEditor
                sections={sections}
                categories={categories}
                onAddSection={handleAddSection}
                onRenameSection={handleRenameSection}
                onRemoveSection={handleRemoveSection}
                onAddRow={handleAddRow}
                onRemoveRow={handleRemoveRow}
                onSeatCountChange={handleSeatCountChange}
                onToggleAisle={handleToggleAisle}
                onRowCategoryChange={handleRowCategoryChange}
              />

              <div className="border-t border-cine-border pt-5">
                <ScreenSettings
                  categories={categories}
                  selectedSeats={selectedSeats}
                  onApply={handleApplyToSelected}
                />
              </div>
            </>
          ) : (
            <SeatCategoryManager
              categories={categories}
              onAdd={handleAddCategory}
              onUpdate={handleUpdateCategory}
              onDelete={handleDeleteCategory}
            />
          )}

        </div>
      </div>

      {/* Persistence notice */}
      <p className="text-[9px] text-cine-muted text-center">
        Local editor mode · Changes are not yet saved to Supabase.
      </p>

    </div>
  )
}
