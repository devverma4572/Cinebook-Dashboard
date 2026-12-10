
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabaseClient'
import { useTheatre } from '../../../../contexts/TheatreContext'
import type { Auditorium } from './types'

interface ScreenRow {
  id: string
  name: string
  projection: string
  sound_system: string
  seat_capacity: number
  rows_count: number
  seats_per_row: number
  status: 'active' | 'inactive'
}

interface NewAuditorium {
  name: string
  projection: string
  soundSystem: string
  seatCapacity: number
  rowsCount: number
  seatsPerRow: number
}

export function useAuditoriums() {
  const { selectedTheatre } = useTheatre()

  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadScreens = useCallback(async () => {
    if (!selectedTheatre?.id) {
      setAuditoriums([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const { data, error: queryError } = await supabase
      .from('screens')
      .select(`
        id,
        name,
        projection,
        sound_system,
        seat_capacity,
        rows_count,
        seats_per_row,
        status
      `)
      .eq('theatre_id', selectedTheatre.id)
      .order('sort_order', { ascending: true })

    if (queryError) {
      setError(queryError.message)
      setAuditoriums([])
      setLoading(false)
      return
    }

    const rows = (data ?? []) as ScreenRow[]

    setAuditoriums(
      rows.map((screen) => ({
        id: screen.id,
        name: screen.name,
        projection: screen.projection,
        soundSystem: screen.sound_system,
        seatCapacity: screen.seat_capacity,
        rowsCount: screen.rows_count,
        seatsPerRow: screen.seats_per_row,
        status: screen.status,
      }))
    )

    setLoading(false)
  }, [selectedTheatre?.id])

  useEffect(() => {
    void loadScreens()
  }, [loadScreens])

  const addAuditorium = async (form: NewAuditorium) => {
    if (!selectedTheatre?.id) {
      throw new Error('Please select a theatre first.')
    }

    const { data, error: insertError } = await supabase
      .from('screens')
      .insert({
        theatre_id: selectedTheatre.id,
        name: form.name.trim(),
        projection: form.projection,
        sound_system: form.soundSystem,
        seat_capacity: form.seatCapacity,
        rows_count: form.rowsCount,
        seats_per_row: form.seatsPerRow,
        status: 'active',
        sort_order: auditoriums.length,
      })
      .select(`
        id,
        name,
        projection,
        sound_system,
        seat_capacity,
        rows_count,
        seats_per_row,
        status
      `)
      .single()

    if (insertError) {
      throw new Error(insertError.message)
    }

    const screen = data as ScreenRow

    const newAuditorium: Auditorium = {
      id: screen.id,
      name: screen.name,
      projection: screen.projection,
      soundSystem: screen.sound_system,
      seatCapacity: screen.seat_capacity,
      rowsCount: screen.rows_count,
      seatsPerRow: screen.seats_per_row,
      status: screen.status,
    }

    setAuditoriums((previous) => [...previous, newAuditorium])

    return newAuditorium
  }

  return {
    auditoriums,
    loading,
    error,
    addAuditorium,
    refreshAuditoriums: loadScreens,
    usingPreviewData: false,
  }
}
