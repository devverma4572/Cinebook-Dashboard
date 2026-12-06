
import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../../../lib/supabaseClient'
import { useAuth } from '../../../../contexts/AuthContext'
import type { Theatre, TheatreProfile } from '../types'

interface UseOwnerTheatresResult {
  theatres: Theatre[]
  profile: TheatreProfile | null
  loading: boolean
  error: string | null
  refreshTheatres: () => Promise<void>
}

const THEATRE_COLUMNS = `
  id,
  name,
  slug,
  theatre_code,
  address,
  city,
  locality,
  contact_number,
  support_email,
  about,
  amenities,
  approval_status,
  created_by,
  created_at,
  updated_at,
  approved_by,
  approved_at,
  rejection_reason,
  reviewed_at
`

export function useOwnerTheatres(): UseOwnerTheatresResult {
  const { user } = useAuth()

  const [theatres, setTheatres] = useState<Theatre[]>([])
  const [profile, setProfile] = useState<TheatreProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshTheatres = useCallback(async () => {
    if (!user) {
      setTheatres([])
      setProfile(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const [theatreResult, profileResult] = await Promise.all([
        supabase
          .from('theatres')
          .select(THEATRE_COLUMNS)
          .eq('created_by', user.id)
          .order('created_at', { ascending: false }),

        supabase
          .from('profiles')
          .select('id, full_name, avatar_url')
          .eq('id', user.id)
          .maybeSingle(),
      ])

      if (theatreResult.error) {
        throw theatreResult.error
      }

      if (profileResult.error) {
        console.warn('Could not load owner profile:', profileResult.error.message)
      }

      setTheatres((theatreResult.data ?? []) as Theatre[])
      setProfile(profileResult.data as TheatreProfile | null)
    } catch (err) {
      console.error('Theatre Hub fetch error:', err)

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your theatres. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    void refreshTheatres()
  }, [refreshTheatres])

  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel(`owner-theatres-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'theatres',
          filter: `created_by=eq.${user.id}`,
        },
        () => {
          void refreshTheatres()
        }
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [user, refreshTheatres])

  return {
    theatres,
    profile,
    loading,
    error,
    refreshTheatres,
  }
}
