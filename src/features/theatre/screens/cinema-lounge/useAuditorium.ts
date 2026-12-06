import { useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabaseClient'
import { useTheatre } from '../../../../contexts/TheatreContext'

import { fallbackAuditoriums } from './data/fallbackAuditorium'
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

export function useAuditoriums() {
  const { selectedTheatre } = useTheatre()

  const [auditoriums, setAuditoriums] = useState<Auditorium[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usingPreviewData, setUsingPreviewData] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function loadScreens() {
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

      if (cancelled) return

      if (queryError) {
        setError(queryError.message)
        setAuditoriums([])
        setUsingPreviewData(false)
        setLoading(false)
        return
      }

      const rows = (data ?? []) as ScreenRow[]

      if (rows.length > 0) {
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
        setUsingPreviewData(false)
      } else {
        // Preview only: no sample records are written to the database.
        setAuditoriums(fallbackAuditoriums)
        setUsingPreviewData(true)
      }

      setLoading(false)
    }

    void loadScreens()

    return () => {
      cancelled = true
    }
  }, [selectedTheatre?.id])

  return {
    auditoriums,
    loading,
    error,
    usingPreviewData,
  }
}