
import {
  Plus,
  Trash2,
  Rows3,
} from 'lucide-react'

import type {
  SeatingSection,
  SeatCategory,
} from './Seat'

interface Props {
  sections: SeatingSection[]
  categories: SeatCategory[]

  onAddSection: () => void
  onRenameSection: (id: string, name: string) => void
  onRemoveSection: (id: string) => void

  onAddRow: (sectionId: string) => void
  onRemoveRow: (sectionId: string, rowId: string) => void

  onSeatCountChange: (
    sectionId: string,
    rowId: string,
    count: number
  ) => void

  onToggleAisle: (
    sectionId: string,
    rowId: string,
    afterSeat: number
  ) => void

  onRowCategoryChange: (
    sectionId: string,
    rowId: string,
    categoryId: string
  ) => void
}

export default function SeatingSectionEditor({
  sections,
  categories,
  onAddSection,
  onRenameSection,
  onRemoveSection,
  onAddRow,
  onRemoveRow,
  onSeatCountChange,
  onToggleAisle,
  onRowCategoryChange,
}: Props) {
  return (
    <div className="space-y-4">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-[12px] font-semibold">
            Seating structure
          </h3>

          <p className="text-[9px] text-cine-muted mt-1">
            Configure sections, rows and aisles.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddSection}
          className="flex items-center gap-1.5 bg-cine-primary px-3 py-2 rounded-lg text-[9px] font-semibold hover:bg-[#d90040] transition-colors"
        >
          <Plus size={12} />
          Add section
        </button>
      </div>

      {/* Sections */}
      {sections.map((section) => (
        <div
          key={section.id}
          className="border border-cine-border rounded-lg overflow-hidden"
        >

          {/* Section header */}
          <div className="bg-[#222229] p-3 flex items-center gap-2">

            <Rows3
              size={14}
              className="text-cine-primary shrink-0"
            />

            <input
              value={section.name}
              onChange={e =>
                onRenameSection(section.id, e.target.value)
              }
              maxLength={40}
              placeholder="Section name"
              className="flex-1 min-w-0 bg-transparent text-[11px] font-medium outline-none"
            />

            {sections.length > 1 && (
              <button
                type="button"
                onClick={() => onRemoveSection(section.id)}
                className="p-2 text-cine-muted hover:text-red-400"
                title="Remove section"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>

          {/* Rows */}
          <div className="p-3 space-y-3">

            {section.rows.map(row => (
              <div
                key={row.id}
                className="bg-[#1b1b22] border border-cine-border rounded-lg p-3 space-y-3"
              >

                {/* Row heading */}
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-medium">
                    Row {row.label}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      onRemoveRow(section.id, row.id)
                    }
                    disabled={section.rows.length <= 1}
                    className="p-1 text-cine-muted hover:text-red-400 disabled:opacity-30"
                    title="Remove row"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>

                {/* Seat count */}
                <div className="flex items-center justify-between gap-3">
                  <label className="text-[9px] text-cine-muted">
                    Number of seats
                  </label>

                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={row.seats.length}
                    onChange={e =>
                      onSeatCountChange(
                        section.id,
                        row.id,
                        Math.min(
                          40,
                          Math.max(1, Number(e.target.value) || 1)
                        )
                      )
                    }
                    className="w-20 bg-[#292930] border border-cine-border rounded-md px-2 py-2 text-[10px] outline-none focus:border-cine-primary"
                  />
                </div>

                {/* Row category */}
                <div className="flex items-center justify-between gap-3">
                  <label className="text-[9px] text-cine-muted">
                    Default category
                  </label>

                  <select
                    value={row.categoryId}
                    onChange={e =>
                      onRowCategoryChange(
                        section.id,
                        row.id,
                        e.target.value
                      )
                    }
                    className="w-32 bg-[#292930] border border-cine-border rounded-md px-2 py-2 text-[10px] outline-none focus:border-cine-primary"
                  >
                    {categories.map(category => (
                      <option
                        key={category.id}
                        value={category.id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Vertical aisle */}
                <div className="space-y-2">

                  <label className="text-[9px] text-cine-muted">
                    Vertical aisle
                  </label>

                  <div className="flex flex-wrap gap-2">

                    {Array.from(
                      {
                        length: Math.max(
                          0,
                          row.seats.length - 1
                        ),
                      },
                      (_, i) => i + 1
                    ).map(position => {
                      const active =
                        row.aislesAfter.includes(position)

                      return (
                        <button
                          key={position}
                          type="button"
                          onClick={() =>
                            onToggleAisle(
                              section.id,
                              row.id,
                              position
                            )
                          }
                          className={`
                            px-2.5 py-1.5 rounded-md border text-[9px]
                            transition-colors
                            ${
                              active
                                ? 'border-cine-primary bg-cine-primary/15 text-cine-primary'
                                : 'border-cine-border text-cine-muted hover:border-gray-500'
                            }
                          `}
                        >
                          {position}|{position + 1}
                        </button>
                      )
                    })}

                  </div>

                  <p className="text-[9px] text-cine-muted">
                    Select a position to insert an aisle between seats.
                  </p>
                </div>

              </div>
            ))}

            {/* Add row */}
            <button
              type="button"
              onClick={() => onAddRow(section.id)}
              className="w-full flex items-center justify-center gap-2 border border-dashed border-cine-border rounded-lg py-2.5 text-[9px] text-cine-muted hover:text-white hover:border-cine-primary transition-colors"
            >
              <Plus size={12} />
              Add row
            </button>

          </div>
        </div>
      ))}

      {/* Empty state */}
      {sections.length === 0 && (
        <div className="text-center py-8 text-[10px] text-cine-muted">
          No seating sections. Add a section to begin.
        </div>
      )}

    </div>
  )
}
