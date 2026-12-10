import { useEffect, useMemo, useState } from 'react'
import {
  Eye,
  EyeOff,
  Armchair,
  Users,
  Save,
  X,
  LayoutTemplate,
  Pencil,
  Trash2,
  Check,
  Loader2,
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

import { useTheatre } from '../../../contexts/TheatreContext'
import { supabase } from '../../../lib/supabaseClient'

interface Props {
  auditorium: Auditorium
}
interface Props {
  auditorium: Auditorium
  onBack: () => void
}

interface RowSelection {
  sectionId: string
  rowId: string
}

const createId = (prefix: string) =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`

function getRowLabel(index: number): string {
  let label = ''
  let number = index + 1

  while (number > 0) {
    number--
    label = String.fromCharCode(65 + number % 26) + label
    number = Math.floor(number / 26)
  }

  return label
}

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

interface SavedLayoutConfig {
  version: number
  categories: SeatCategory[]
  sections: SeatingSection[]
}

interface SeatLayoutTemplate {
  id: string
  name: string
  description: string | null
  layout_config: unknown
  created_at: string
}

function createDefaultLayout(auditorium: Auditorium) {
  const initialCategory: SeatCategory = {
    id: 'cat-general',
    name: 'General',
    price: 250,
    color: '#754052',
  }

  const rows = Math.min(50, Math.max(1, auditorium.rowsCount || 8))
  const seats = Math.min(40, Math.max(1, auditorium.seatsPerRow || 12))

  return {
    categories: [initialCategory],
    sections: createInitialSections(rows, seats, initialCategory),
  }
}

function isSavedLayoutConfig(value: unknown): value is SavedLayoutConfig {
  if (!value || typeof value !== 'object') return false

  const config = value as Partial<SavedLayoutConfig>

  return (
    Array.isArray(config.categories) &&
    config.categories.length > 0 &&
    Array.isArray(config.sections) &&
    config.sections.length > 0
  )
}

export default function ScreensSeatMap({
  auditorium,
  onBack,
}: Props) {
  const { selectedTheatre } = useTheatre()

  const [categories, setCategories] = useState<SeatCategory[]>([
    {
      id: 'cat-general',
      name: 'General',
      price: 250,
      color: '#754052',
    },
  ])

  const [sections, setSections] = useState<SeatingSection[]>([])

  // Row and seat selection are mutually exclusive.
  const [rowSelection, setRowSelection] =
    useState<RowSelection | null>(null)

  const [selectedSeatIds, setSelectedSeatIds] =
    useState<string[]>([])

  const [previewMode, setPreviewMode] = useState(false)

  const [activeTab, setActiveTab] = useState<
    'structure' | 'categories'
  >('structure')

  const [layoutLoading, setLayoutLoading] = useState(true)
  const [layoutReady, setLayoutReady] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState('')
  const [loadError, setLoadError] = useState('')

  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateDescription, setTemplateDescription] = useState('')
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [templateMessage, setTemplateMessage] = useState('')

  const [showTemplateBrowser, setShowTemplateBrowser] = useState(false)
  const [templates, setTemplates] = useState<SeatLayoutTemplate[]>([])
  const [loadingTemplates, setLoadingTemplates] = useState(false)
  const [templateBrowserError, setTemplateBrowserError] = useState('')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
  const [applyingTemplate, setApplyingTemplate] = useState(false)
  const [templateActionId, setTemplateActionId] = useState<string | null>(null)

  // Load the saved layout for this auditorium and selected theatre.
  useEffect(() => {
    let active = true

    const loadLayout = async () => {
      setLayoutLoading(true)
      setLayoutReady(false)
      setLoadError('')
      setSaveMessage('')
      setRowSelection(null)
      setSelectedSeatIds([])
      setPreviewMode(false)
      setActiveTab('structure')

      if (!selectedTheatre?.id) {
        setCategories([])
        setSections([])
        setLoadError('Select a theatre before configuring its seat layout.')
        setLayoutLoading(false)
        return
      }

      try {
        const { data, error } = await supabase
          .from('screen_seat_layouts')
          .select('id, layout_config')
          .eq('screen_id', auditorium.id)
          .eq('theatre_id', selectedTheatre.id)
          .maybeSingle()

        if (error) throw error
        if (!active) return

        const config = data?.layout_config

        if (isSavedLayoutConfig(config)) {
          setCategories(config.categories)
          setSections(config.sections)
        } else {
          const defaults = createDefaultLayout(auditorium)
          setCategories(defaults.categories)
          setSections(defaults.sections)
        }

        setLayoutReady(true)
      } catch (error) {
        console.error('Error loading auditorium seat layout:', error)

        if (active) {
          setLoadError(
            error instanceof Error
              ? error.message
              : 'Unable to load the saved seat layout.'
          )
        }
      } finally {
        if (active) setLayoutLoading(false)
      }
    }

    void loadLayout()

    return () => {
      active = false
    }
  }, [
    auditorium.id,
    auditorium.rowsCount,
    auditorium.seatsPerRow,
    selectedTheatre?.id,
  ])

  // Persist the complete editor state as JSONB.
  const handleSaveLayout = async () => {
    if (!selectedTheatre?.id || !layoutReady || saving) return

    setSaving(true)
    setSaveMessage('')

    const layoutConfig: SavedLayoutConfig = {
      version: 1,
      categories,
      sections,
    }

    try {
      const { error } = await supabase
        .from('screen_seat_layouts')
        .upsert(
          {
            screen_id: auditorium.id,
            theatre_id: selectedTheatre.id,
            layout_config: layoutConfig,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'screen_id' }
        )

      if (error) throw error

      setSaveMessage('Seat layout saved successfully.')
    } catch (error) {
      console.error('Error saving auditorium seat layout:', error)
      setSaveMessage(
        error instanceof Error
          ? `Save failed: ${error.message}`
          : 'Unable to save the seat layout.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Save the current seating configuration as a reusable theatre template.
  const handleSaveAsTemplate = async () => {
    const name = templateName.trim()
    const description = templateDescription.trim()

    if (!selectedTheatre?.id || !layoutReady || savingTemplate) return

    if (!name) {
      setTemplateMessage('Please enter a template name.')
      return
    }

    if (name.length > 80) {
      setTemplateMessage('Template name must be 80 characters or fewer.')
      return
    }

    setSavingTemplate(true)
    setTemplateMessage('')

    try {
      const { data: authData, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError

      const { error } = await supabase
        .from('seat_layout_templates')
        .insert({
          theatre_id: selectedTheatre.id,
          name,
          description: description || null,
          layout_config: {
            version: 1,
            categories,
            sections,
          },
          created_by: authData.user?.id ?? null,
        })

      if (error) throw error

      setTemplateMessage('Template saved successfully.')
      setTemplateName('')
      setTemplateDescription('')
      setShowTemplateModal(false)
    } catch (error) {
      console.error('Error saving seat layout template:', error)
      setTemplateMessage(
        error instanceof Error
          ? `Template save failed: ${error.message}`
          : 'Unable to save the template.'
      )
    } finally {
      setSavingTemplate(false)
    }
  }

  // Fetch templates belonging only to the currently selected theatre.
  const handleOpenTemplateBrowser = async () => {
    if (!selectedTheatre?.id || loadingTemplates) return

    setShowTemplateBrowser(true)
    setLoadingTemplates(true)
    setTemplateBrowserError('')
    setSelectedTemplateId(null)

    try {
      const { data, error } = await supabase
        .from('seat_layout_templates')
        .select('id, name, description, layout_config, created_at')
        .eq('theatre_id', selectedTheatre.id)
        .order('updated_at', { ascending: false })

      if (error) throw error
      setTemplates((data ?? []) as SeatLayoutTemplate[])
    } catch (error) {
      console.error('Error loading seat layout templates:', error)
      setTemplateBrowserError(
        error instanceof Error ? error.message : 'Unable to load templates.'
      )
    } finally {
      setLoadingTemplates(false)
    }
  }

  const selectedTemplate = templates.find(
    template => template.id === selectedTemplateId
  ) ?? null

  const selectedTemplateConfig = selectedTemplate &&
    isSavedLayoutConfig(selectedTemplate.layout_config)
    ? selectedTemplate.layout_config
    : null

  const handleApplyTemplate = () => {
    if (!selectedTemplate || !selectedTemplateConfig || applyingTemplate) return

    const confirmed = window.confirm(
      `Apply "${selectedTemplate.name}" to ${auditorium.name}? This replaces the current editor changes. The saved auditorium layout will not change until you click Save Layout.`
    )
    if (!confirmed) return

    setApplyingTemplate(true)
    try {
      // Clone the JSON data so later edits cannot mutate the template object.
      const config = JSON.parse(JSON.stringify(selectedTemplateConfig)) as SavedLayoutConfig
      setCategories(config.categories)
      setSections(config.sections)
      setRowSelection(null)
      setSelectedSeatIds([])
      setPreviewMode(false)
      setActiveTab('structure')
      setSaveMessage('Template applied to the editor. Click Save Layout to persist it to this auditorium.')
      setShowTemplateBrowser(false)
    } catch (error) {
      console.error('Error applying seat layout template:', error)
      setTemplateBrowserError('Unable to apply this template. Its layout data may be invalid.')
    } finally {
      setApplyingTemplate(false)
    }
  }

  const handleRenameTemplate = async (template: SeatLayoutTemplate) => {
    const nextName = window.prompt('Enter a new template name:', template.name)?.trim()
    if (!nextName || nextName === template.name) return
    if (nextName.length > 80) {
      setTemplateBrowserError('Template name must be 80 characters or fewer.')
      return
    }
    if (!selectedTheatre?.id) return

    setTemplateActionId(template.id)
    setTemplateBrowserError('')
    try {
      const { data, error } = await supabase
        .from('seat_layout_templates')
        .update({ name: nextName, updated_at: new Date().toISOString() })
        .eq('id', template.id)
        .eq('theatre_id', selectedTheatre.id)
        .select('id, name, description, layout_config, created_at')
        .single()
      if (error) throw error
      setTemplates(current => current.map(item => item.id === template.id ? data as SeatLayoutTemplate : item))
    } catch (error) {
      console.error('Error renaming seat layout template:', error)
      setTemplateBrowserError(error instanceof Error ? error.message : 'Unable to rename template.')
    } finally {
      setTemplateActionId(null)
    }
  }

  const handleDeleteTemplate = async (template: SeatLayoutTemplate) => {
    const confirmed = window.confirm(`Delete the template "${template.name}"? This cannot be undone.`)
    if (!confirmed || !selectedTheatre?.id) return

    setTemplateActionId(template.id)
    setTemplateBrowserError('')
    try {
      const { error } = await supabase
        .from('seat_layout_templates')
        .delete()
        .eq('id', template.id)
        .eq('theatre_id', selectedTheatre.id)
      if (error) throw error
      setTemplates(current => current.filter(item => item.id !== template.id))
      if (selectedTemplateId === template.id) setSelectedTemplateId(null)
    } catch (error) {
      console.error('Error deleting seat layout template:', error)
      setTemplateBrowserError(error instanceof Error ? error.message : 'Unable to delete template.')
    } finally {
      setTemplateActionId(null)
    }
  }

  // Flatten all seats.
  const allSeats = useMemo(
    () =>
      sections.flatMap(section =>
        section.rows.flatMap(row => row.seats)
      ),
    [sections]
  )

  // Currently selected seat objects.
  const selectedSeats = useMemo(
    () =>
      allSeats.filter(seat =>
        selectedSeatIds.includes(seat.id)
      ),
    [allSeats, selectedSeatIds]
  )

  // Resolve selected row from its IDs.
  const selectedRow = useMemo(() => {
    if (!rowSelection) return null

    const section = sections.find(
      item => item.id === rowSelection.sectionId
    )

    const row = section?.rows.find(
      item => item.id === rowSelection.rowId
    )

    if (!section || !row) return null

    return {
      sectionId: section.id,
      row,
    }
  }, [sections, rowSelection])

  // Statistics.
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

  // Select a row from the grid or sidebar.
  const handleRowSelect = (
    sectionId: string,
    rowId: string
  ) => {
    if (previewMode) return

    const alreadySelected =
      rowSelection?.sectionId === sectionId &&
      rowSelection?.rowId === rowId

    setSelectedSeatIds([])

    setRowSelection(
      alreadySelected
        ? null
        : { sectionId, rowId }
    )

    setActiveTab('structure')
  }

  // Select individual seats.
  const handleSeatClick = (seat: SeatData) => {
    if (previewMode) return

    setRowSelection(null)

    setSelectedSeatIds(current =>
      current.includes(seat.id)
        ? current.filter(id => id !== seat.id)
        : [...current, seat.id]
    )

    setActiveTab('structure')
  }

  // Add a section.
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

    setSelectedSeatIds([])
    setRowSelection({
      sectionId: newSection.id,
      rowId: newSection.rows[0].id,
    })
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

    if (rowSelection?.sectionId === id) {
      setRowSelection(null)
    }
  }

  // Add a row.
  const handleAddRow = (sectionId: string) => {
    const category = categories[0]

    if (!category) return

    const label = getNextRowLabel(sections)

    const section = sections.find(
      item => item.id === sectionId
    )

    if (!section) return

    const previousCount =
      section.rows[section.rows.length - 1]?.seats.length ?? 12

    const newRow = createRow(
      label,
      previousCount,
      category.id,
      category.price
    )

    updateSection(sectionId, section => ({
      ...section,
      rows: [...section.rows, newRow],
    }))

    setSelectedSeatIds([])
    setRowSelection({
      sectionId,
      rowId: newRow.id,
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

    if (rowSelection?.rowId === rowId) {
      setRowSelection(null)
    }
  }

  // Change the number of seats in a row.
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

        if (existing) return existing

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
          ? { ...item, seats: newSeats }
          : item
      ),
    }))

    setSelectedSeatIds(current =>
      current.filter(id =>
        !removedIds.includes(id)
      )
    )
  }

  // Toggle a vertical aisle.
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

  // Change the default category of a row.
  // Individual overrides remain unchanged.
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

  // Apply individual seat properties.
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

  // Add category.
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

  // Update category.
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

  // Prevent deleting a category that is in use.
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

      {/* Header */}
      <div className="flex flex-wrap justify-between items-center gap-3 pl-5">
        <div>
          <h2 className="text-[14px] font-semibold">
            {auditorium.name} · Seat Editor
          </h2>

          <p className="text-[10px] text-cine-muted mt-1">
            Design and customize your auditorium seating arrangement.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleOpenTemplateBrowser}
            disabled={!layoutReady || layoutLoading || !selectedTheatre || loadingTemplates}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-cine-border bg-cine-card hover:bg-[#292932] disabled:opacity-50 disabled:cursor-not-allowed text-[10px] font-semibold"
          >
            <LayoutTemplate size={13} />
            Load template
          </button>

          <button
            type="button"
            onClick={() => {
              setTemplateMessage('')
              setShowTemplateModal(true)
            }}
            disabled={!layoutReady || layoutLoading || !selectedTheatre}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-cine-border bg-cine-card hover:bg-[#292932] disabled:opacity-50 disabled:cursor-not-allowed text-[10px] font-semibold"
          >
            <Save size={13} />
            Save as template
          </button>

          <button
            type="button"
            onClick={handleSaveLayout}
            disabled={!layoutReady || layoutLoading || saving || !selectedTheatre}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cine-primary text-white hover:bg-[#d90040] disabled:opacity-50 disabled:cursor-not-allowed text-[10px] font-semibold transition-colors"
          >
            <Save size={13} />
            {saving ? 'Saving...' : 'Save layout'}
          </button>

          {/* <button
            type="button"
            onClick={() => {
              setPreviewMode(current => !current)
              setSelectedSeatIds([])
              setRowSelection(null)
            }}
            disabled={!layoutReady || layoutLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cine-primary hover:bg-[#d90040] disabled:opacity-50 disabled:cursor-not-allowed text-[10px] font-semibold"
          >
            {previewMode ? (
              <EyeOff size={13} />
            ) : (
              <Eye size={13} />
            )}

            {previewMode ? 'Exit preview' : 'Preview layout'}
          </button> */}
        </div>
      </div>

      {layoutLoading && (
        <div className="rounded-lg border border-cine-border bg-cine-card p-4 text-[10px] text-cine-muted">
          Loading saved seat layout...
        </div>
      )}

      {!layoutLoading && loadError && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-[10px] text-red-300">
          {loadError}
        </div>
      )}

      {saveMessage && (
        <div className={`rounded-lg border p-3 text-[10px] ${saveMessage.startsWith('Save failed') || saveMessage.startsWith('Unable')
            ? 'border-red-500/30 bg-red-500/10 text-red-300'
            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          }`}>
          {saveMessage}
        </div>
      )}

      {templateMessage && !showTemplateModal && (
        <div className={`rounded-lg border p-3 text-[10px] ${templateMessage.includes('failed') || templateMessage.startsWith('Unable')
            ? 'border-red-500/30 bg-red-500/10 text-red-300'
            : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          }`}>
          {templateMessage}
        </div>
      )}

      {!layoutLoading && layoutReady && (
        <>
          {showTemplateModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
              <div className="w-full max-w-md rounded-xl border border-cine-border bg-cine-card p-5 shadow-2xl">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-[13px] font-semibold">Save seat layout as template</h3>
                    <p className="mt-1 text-[10px] text-cine-muted">
                      Save this seating arrangement for reuse in another auditorium in {selectedTheatre?.name ?? 'this theatre'}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTemplateModal(false)}
                    disabled={savingTemplate}
                    className="rounded-md p-1 text-cine-muted hover:bg-[#292932] hover:text-white disabled:opacity-50"
                    aria-label="Close template dialog"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="space-y-1.5">
                    <label htmlFor="seat-template-name" className="text-[10px] text-cine-muted">Template name</label>
                    <input
                      id="seat-template-name"
                      value={templateName}
                      onChange={event => setTemplateName(event.target.value)}
                      maxLength={80}
                      placeholder="e.g. Premium 6-row layout"
                      className="w-full rounded-lg border border-cine-border bg-[#222229] px-3 py-2.5 text-[11px] outline-none focus:border-cine-primary"
                      autoFocus
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="seat-template-description" className="text-[10px] text-cine-muted">Description (optional)</label>
                    <textarea
                      id="seat-template-description"
                      value={templateDescription}
                      onChange={event => setTemplateDescription(event.target.value)}
                      rows={3}
                      placeholder="Add a short note about this seating layout..."
                      className="w-full resize-none rounded-lg border border-cine-border bg-[#222229] px-3 py-2.5 text-[11px] outline-none focus:border-cine-primary"
                    />
                  </div>

                  {templateMessage && (
                    <p className="text-[10px] text-red-300">{templateMessage}</p>
                  )}

                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowTemplateModal(false)}
                      disabled={savingTemplate}
                      className="rounded-lg border border-cine-border px-4 py-2.5 text-[10px] font-medium text-cine-muted hover:bg-[#292932] disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveAsTemplate}
                      disabled={savingTemplate || !templateName.trim()}
                      className="flex items-center gap-2 rounded-lg bg-cine-primary px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-[#d90040] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Save size={13} />
                      {savingTemplate ? 'Saving...' : 'Save template'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {showTemplateBrowser && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4">
              <div className="w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-xl border border-cine-border bg-cine-card shadow-2xl flex flex-col">
                <div className="flex items-start justify-between gap-3 border-b border-cine-border p-5">
                  <div>
                    <h3 className="text-[14px] font-semibold">Seat layout templates</h3>
                    <p className="mt-1 text-[10px] text-cine-muted">
                      Templates saved for {selectedTheatre?.name ?? 'this theatre'}.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowTemplateBrowser(false)}
                    className="rounded-md p-1 text-cine-muted hover:bg-[#292932] hover:text-white"
                    aria-label="Close template browser"
                  >
                    <X size={16} />
                  </button>
                </div>

                {templateBrowserError && (
                  <div className="mx-5 mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-[10px] text-red-300">
                    {templateBrowserError}
                  </div>
                )}

                <div className="grid min-h-0 flex-1 grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <div className="min-h-0 overflow-y-auto border-b border-cine-border p-4 md:border-b-0 md:border-r">
                    {loadingTemplates ? (
                      <div className="flex items-center justify-center gap-2 py-12 text-[11px] text-cine-muted">
                        <Loader2 size={15} className="animate-spin" /> Loading templates...
                      </div>
                    ) : templates.length === 0 ? (
                      <div className="rounded-lg border border-dashed border-cine-border p-6 text-center">
                        <LayoutTemplate size={24} className="mx-auto mb-2 text-cine-muted" />
                        <p className="text-[11px] font-medium">No templates yet</p>
                        <p className="mt-1 text-[9px] text-cine-muted">Use “Save as template” to create your first reusable layout.</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {templates.map(template => {
                          const config = isSavedLayoutConfig(template.layout_config)
                            ? template.layout_config
                            : null
                          const seatCount = config?.sections.reduce(
                            (total, section) => total + section.rows.reduce((rowTotal, row) => rowTotal + row.seats.length, 0), 0
                          ) ?? 0
                          const isSelected = selectedTemplateId === template.id
                          const isBusy = templateActionId === template.id

                          return (
                            <div
                              key={template.id}
                              className={`rounded-lg border p-3 transition-colors ${isSelected ? 'border-cine-primary bg-cine-primary/10' : 'border-cine-border bg-[#222229] hover:border-gray-500'}`}
                            >
                              <button
                                type="button"
                                onClick={() => setSelectedTemplateId(template.id)}
                                className="w-full text-left"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-[11px] font-semibold">{template.name}</span>
                                  {isSelected && <Check size={13} className="shrink-0 text-cine-primary" />}
                                </div>
                                <p className="mt-1 line-clamp-2 text-[9px] text-cine-muted">
                                  {template.description || 'No description provided.'}
                                </p>
                                <p className="mt-2 text-[9px] text-cine-muted">
                                  {config ? `${config.sections.length} sections · ${config.sections.reduce((sum, section) => sum + section.rows.length, 0)} rows · ${seatCount} seats` : 'Invalid or unsupported layout data'}
                                </p>
                              </button>
                              <div className="mt-2 flex justify-end gap-1 border-t border-cine-border pt-2">
                                <button
                                  type="button"
                                  onClick={() => void handleRenameTemplate(template)}
                                  disabled={isBusy}
                                  title="Rename template"
                                  className="rounded-md p-1.5 text-cine-muted hover:bg-[#34343d] hover:text-white disabled:opacity-40"
                                >
                                  {isBusy ? <Loader2 size={12} className="animate-spin" /> : <Pencil size={12} />}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void handleDeleteTemplate(template)}
                                  disabled={isBusy}
                                  title="Delete template"
                                  className="rounded-md p-1.5 text-cine-muted hover:bg-red-500/10 hover:text-red-400 disabled:opacity-40"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <div className="min-h-0 overflow-y-auto p-5">
                    {selectedTemplate ? (
                      <>
                        <h4 className="text-[12px] font-semibold">Template preview</h4>
                        <p className="mt-1 text-[10px] text-cine-muted">{selectedTemplate.name}</p>
                        <p className="mt-3 text-[10px] leading-relaxed text-cine-muted">
                          {selectedTemplate.description || 'No description provided.'}
                        </p>
                        {selectedTemplateConfig ? (
                          <>
                            <div className="mt-4 grid grid-cols-2 gap-2">
                              <div className="rounded-lg bg-[#222229] p-3">
                                <p className="text-[9px] text-cine-muted">Sections</p>
                                <p className="mt-1 text-lg font-semibold">{selectedTemplateConfig.sections.length}</p>
                              </div>
                              <div className="rounded-lg bg-[#222229] p-3">
                                <p className="text-[9px] text-cine-muted">Rows</p>
                                <p className="mt-1 text-lg font-semibold">{selectedTemplateConfig.sections.reduce((sum, section) => sum + section.rows.length, 0)}</p>
                              </div>
                              <div className="rounded-lg bg-[#222229] p-3">
                                <p className="text-[9px] text-cine-muted">Total seats</p>
                                <p className="mt-1 text-lg font-semibold">{selectedTemplateConfig.sections.reduce((sum, section) => sum + section.rows.reduce((rowSum, row) => rowSum + row.seats.length, 0), 0)}</p>
                              </div>
                              <div className="rounded-lg bg-[#222229] p-3">
                                <p className="text-[9px] text-cine-muted">Categories</p>
                                <p className="mt-1 text-lg font-semibold">{selectedTemplateConfig.categories.length}</p>
                              </div>
                            </div>

                            <div className="mt-5 space-y-2">
                              <p className="text-[10px] font-semibold">Seat categories</p>
                              {selectedTemplateConfig.categories.map(category => (
                                <div key={category.id} className="flex items-center justify-between gap-2 rounded-md bg-[#222229] px-3 py-2">
                                  <span className="flex min-w-0 items-center gap-2 text-[10px]">
                                    <span className="h-3 w-3 shrink-0 rounded-sm border border-white/10" style={{ backgroundColor: category.color }} />
                                    <span className="truncate">{category.name}</span>
                                  </span>
                                  <span className="text-[10px] text-cine-muted">₹{category.price}</span>
                                </div>
                              ))}
                            </div>

                            <div className="mt-5 space-y-2">
                              <p className="text-[10px] font-semibold">Seating sections</p>
                              {selectedTemplateConfig.sections.map(section => (
                                <div key={section.id} className="rounded-md border border-cine-border p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-medium">{section.name}</span>
                                    <span className="text-[9px] text-cine-muted">{section.rows.length} rows</span>
                                  </div>
                                  <p className="mt-1 text-[9px] text-cine-muted">
                                    {section.rows.reduce((sum, row) => sum + row.seats.length, 0)} seats · {section.rows.reduce((sum, row) => sum + row.aislesAfter.length, 0)} aisle positions
                                  </p>
                                </div>
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={handleApplyTemplate}
                              disabled={applyingTemplate}
                              className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-cine-primary px-4 py-3 text-[10px] font-semibold text-white hover:bg-[#d90040] disabled:opacity-50"
                            >
                              {applyingTemplate ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                              Apply template to this auditorium
                            </button>
                            <p className="mt-2 text-center text-[9px] text-cine-muted">
                              Applying changes the editor only. Click Save Layout separately to save it to this auditorium.
                            </p>
                          </>
                        ) : (
                          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-[10px] text-red-300">
                            This template has invalid layout data and cannot be applied.
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="flex h-full min-h-[220px] items-center justify-center text-center text-[10px] text-cine-muted">
                        Select a template to preview its layout details.
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end border-t border-cine-border p-4">
                  <button
                    type="button"
                    onClick={() => setShowTemplateBrowser(false)}
                    className="rounded-lg border border-cine-border px-4 py-2 text-[10px] font-medium text-cine-muted hover:bg-[#292932] hover:text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}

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

            {/* Seating visualization */}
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
                selectedRowId={rowSelection?.rowId ?? null}
                onSeatClick={handleSeatClick}
                onRowClick={handleRowSelect}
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
                    : selectedSeats.length > 0
                      ? 'Individual seat selection active.'
                      : selectedRow
                        ? `Editing Row ${selectedRow.row.label}.`
                        : 'Select a row or individual seat to edit.'}
                </p>
              </div>
            </div>

            {/* Right editing panel */}
            <div className="bg-cine-card border border-cine-border rounded-xl p-4 sm:p-5 h-fit space-y-5">

              {/* Tabs */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('structure')}
                  className={`flex-1 py-2.5 rounded-lg text-[10px] font-medium ${activeTab === 'structure'
                      ? 'bg-cine-primary text-white'
                      : 'bg-[#222229] text-cine-muted'
                    }`}
                >
                  Structure
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('categories')}
                  className={`flex-1 py-2.5 rounded-lg text-[10px] font-medium ${activeTab === 'categories'
                      ? 'bg-cine-primary text-white'
                      : 'bg-[#222229] text-cine-muted'
                    }`}
                >
                  Categories
                </button>
              </div>

              {activeTab === 'structure' ? (
                <>
                  {/* Compact section and row list */}
                  <SeatingSectionEditor
                    sections={sections}
                    categories={categories}
                    selectedRow={selectedRow}
                    hasSeatSelection={selectedSeats.length > 0}
                    onSelectRow={handleRowSelect}
                    onAddSection={handleAddSection}
                    onRenameSection={handleRenameSection}
                    onRemoveSection={handleRemoveSection}
                    onAddRow={handleAddRow}
                    onRemoveRow={handleRemoveRow}
                    onSeatCountChange={handleSeatCountChange}
                    onToggleAisle={handleToggleAisle}
                    onRowCategoryChange={handleRowCategoryChange}
                  />

                  {/* Individual seat editor */}
                  {selectedSeats.length > 0 && (
                    <div className="border-t border-cine-border pt-5">
                      <ScreenSettings
                        categories={categories}
                        selectedSeats={selectedSeats}
                        onApply={handleApplyToSelected}
                      />
                    </div>
                  )}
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

          <p className="text-[9px] text-cine-muted text-center">
            Changes are stored for {auditorium.name} in {selectedTheatre?.name}.
            Remember to save after making edits.
          </p>
        </>
      )}

    </div>
  )
}
