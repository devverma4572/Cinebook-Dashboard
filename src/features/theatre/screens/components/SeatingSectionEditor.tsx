
import {
  Plus,
  Minus,
  Trash2,
  Rows3,
  ChevronDown,
  ChevronRight,
} from 'lucide-react'

import type {
  SeatingSection,
  SeatCategory,
  SeatRow,
} from './Seat'

interface Props {
  sections: SeatingSection[]
  categories: SeatCategory[]

  selectedRow: {
    sectionId: string
    row: SeatRow
  } | null

  hasSeatSelection: boolean

  onSelectRow: (sectionId: string, rowId: string) => void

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
  selectedRow,
  hasSeatSelection,
  onSelectRow,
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
            Select a row to configure it.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddSection}
          className="flex items-center gap-1.5 bg-cine-primary px-3 py-2 rounded-lg text-[9px] font-semibold hover:bg-[#d90040]"
        >
          <Plus size={12} />
          Add section
        </button>
      </div>

      {/* Sections */}
      <div className="space-y-3">

        {sections.map(section => (
          <div
            key={section.id}
            className="border border-cine-border rounded-lg overflow-hidden"
          >

            {/* Section header - fixed */}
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
                className="flex-1 min-w-0 bg-transparent text-[11px] font-medium outline-none"
                placeholder="Section name"
              />

              <span className="text-[9px] text-cine-muted">
                {section.rows.length} rows
              </span>

              {sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveSection(section.id)}
                  className="p-1.5 text-cine-muted hover:text-red-400"
                  title="Remove section"
                >
                  <Trash2 size={12} />
                </button>
              )}
            </div>

            {/* Scrollable row list - approximately 4 rows */}
            <div
              className="
                max-h-[184px]
                overflow-y-auto
                p-2
                space-y-1
                scrollbar-thin
                scrollbar-thumb-[#45454f]
                scrollbar-track-transparent
              "
            >
              {section.rows.map(row => {
                const active =
                  selectedRow?.row.id === row.id

                return (
                  <div
                    key={row.id}
                    className="w-full flex items-center gap-1"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        onSelectRow(section.id, row.id)
                      }
                      className={`
                        flex-1 min-w-0 flex items-center justify-between
                        px-3 py-2.5 rounded-md text-left
                        transition-colors
                        ${
                          active
                            ? 'bg-cine-primary/15 border border-cine-primary/40 text-white'
                            : 'border border-transparent hover:bg-[#292930] text-cine-muted'
                        }
                      `}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {active ? (
                          <ChevronDown
                            size={12}
                            className="text-cine-primary shrink-0"
                          />
                        ) : (
                          <ChevronRight size={12} />
                        )}

                        <span className="text-[10px] font-medium">
                          Row {row.label}
                        </span>
                      </div>

                      <span className="text-[9px] shrink-0">
                        {row.seats.length} seats
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onRemoveRow(section.id, row.id)}
                      disabled={section.rows.length <= 1}
                      className="
                        shrink-0 w-7 h-7 flex items-center justify-center
                        rounded-md text-cine-muted
                        hover:text-red-400 hover:bg-red-400/10
                        disabled:opacity-25 disabled:cursor-not-allowed
                        transition-colors
                      "
                      title={
                        section.rows.length <= 1
                          ? 'A section must have at least one row'
                          : `Remove Row ${row.label}`
                      }
                      aria-label={`Remove Row ${row.label}`}
                    >
                      <Minus size={13} />
                    </button>
                  </div>
                )
              })}
            </div>

            {/* Add row - fixed below scrollable list */}
            <div className="p-2 pt-0">
              <button
                type="button"
                onClick={() => onAddRow(section.id)}
                className="w-full flex items-center justify-center gap-2 border border-dashed border-cine-border rounded-md py-2.5 text-[9px] text-cine-muted hover:text-white hover:border-cine-primary transition-colors"
              >
                <Plus size={12} />
                Add row
              </button>
            </div>

          </div>
        ))}

      </div>

      {/* Selected row editor */}
      {selectedRow && (
        <div className="border border-cine-primary/40 bg-[#202027] rounded-lg overflow-hidden">

          <div className="flex items-center justify-between p-3 border-b border-cine-border">
            <div>
              <p className="text-[11px] font-semibold">
                Row {selectedRow.row.label}
              </p>

              <p className="text-[9px] text-cine-muted mt-1">
                Edit entire row configuration
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                onRemoveRow(
                  selectedRow.sectionId,
                  selectedRow.row.id
                )
              }
              disabled={
                sections.find(
                  section =>
                    section.id === selectedRow.sectionId
                )?.rows.length === 1
              }
              className="p-2 text-cine-muted hover:text-red-400 disabled:opacity-30"
              title="Remove row"
            >
              <Trash2 size={13} />
            </button>
          </div>

          <div className="p-3 space-y-4">

            {/* Seat count */}
            <div className="flex items-center justify-between gap-3">
              <label className="text-[10px] text-cine-muted">
                Number of seats
              </label>

              <input
                type="number"
                min={1}
                max={40}
                value={selectedRow.row.seats.length}
                onChange={e =>
                  onSeatCountChange(
                    selectedRow.sectionId,
                    selectedRow.row.id,
                    Math.min(
                      40,
                      Math.max(1, Number(e.target.value) || 1)
                    )
                  )
                }
                className="w-20 bg-[#292930] border border-cine-border rounded-md px-2 py-2 text-[10px] outline-none focus:border-cine-primary"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-[10px] text-cine-muted">
                Default seat category
              </label>

              <select
                value={selectedRow.row.categoryId}
                onChange={e =>
                  onRowCategoryChange(
                    selectedRow.sectionId,
                    selectedRow.row.id,
                    e.target.value
                  )
                }
                className="w-full bg-[#292930] border border-cine-border rounded-md px-3 py-2.5 text-[10px] outline-none focus:border-cine-primary"
              >
                {categories.map(category => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name} · ₹{category.price}
                  </option>
                ))}
              </select>
            </div>

            {/* Vertical aisles */}
            <div className="space-y-2">
              <label className="text-[10px] text-cine-muted">
                Vertical aisle positions
              </label>

              <div className="grid grid-cols-4 gap-2">
                {Array.from(
                  {
                    length: Math.max(
                      0,
                      selectedRow.row.seats.length - 1
                    ),
                  },
                  (_, i) => i + 1
                ).map(position => {
                  const active =
                    selectedRow.row.aislesAfter.includes(position)

                  return (
                    <button
                      key={position}
                      type="button"
                      onClick={() =>
                        onToggleAisle(
                          selectedRow.sectionId,
                          selectedRow.row.id,
                          position
                        )
                      }
                      className={`
                        py-2 rounded-md border text-[9px]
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

            <div className="flex justify-between text-[9px] text-cine-muted pt-2 border-t border-cine-border">
              <span>Row capacity</span>
              <span>{selectedRow.row.seats.length} seats</span>
            </div>

          </div>
        </div>
      )}

      {/* Empty state */}
      {!selectedRow && !hasSeatSelection && (
        <div className="border border-dashed border-cine-border rounded-lg p-5 text-center">
          <Rows3
            size={22}
            className="mx-auto text-cine-muted mb-2"
          />

          <p className="text-[10px] text-cine-muted">
            Select a row from the seating arrangement to edit it.
          </p>
        </div>
      )}

    </div>
  )
}
