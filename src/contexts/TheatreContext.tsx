
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { supabase } from '../lib/supabaseClient'
import { useAuth } from './AuthContext'

export interface Theatre {
  id: string
  name: string
  city: string | null
  locality: string | null
  approval_status: string
  role: string
}

interface TheatreContextType {
  theatres: Theatre[]
  selectedTheatre: Theatre | null
  loading: boolean
  error: string | null
  selectTheatre: (theatreId: string) => void
}

const TheatreContext = createContext<TheatreContextType | undefined>(
  undefined
)

export function TheatreProvider({
  children,
}: {
  children: ReactNode
}) {
  const { user, loading: authLoading } = useAuth()

  const [theatres, setTheatres] = useState<Theatre[]>([])
  const [selectedTheatre, setSelectedTheatre] =
    useState<Theatre | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const fetchTheatres = async () => {
      if (authLoading) return

      if (!user) {
        setTheatres([])
        setSelectedTheatre(null)
        setLoading(false)
        setError(null)
        return
      }

      setLoading(true)
      setError(null)

      try {
        const { data, error: fetchError } = await supabase
          .from('theatre_members')
          .select(`
            theatre_id,
            role,
            status,
            theatres (
              id,
              name,
              city,
              locality,
              approval_status
            )
          `)
          .eq('user_id', user.id)
          .eq('status', 'active')

        if (fetchError) throw fetchError

        const memberships = (data ?? []) as unknown as {
          theatre_id: string
          role: string
          status: string
          theatres:
            | {
                id: string
                name: string
                city: string | null
                locality: string | null
                approval_status: string
              }
            | null
            | {
                id: string
                name: string
                city: string | null
                locality: string | null
                approval_status: string
              }[]
        }[]

        const availableTheatres: Theatre[] = memberships
          .flatMap((membership) => {
            const related = membership.theatres
            const theatre = Array.isArray(related)
              ? related[0]
              : related

            if (
              !theatre ||
              theatre.approval_status !== 'approved'
            ) {
              return []
            }

            return [{
              ...theatre,
              role: membership.role,
            }]
          })

        if (!active) return

        setTheatres(availableTheatres)

        const storageKey = `cinebook:selected-theatre:${user.id}`
        const savedTheatreId = localStorage.getItem(storageKey)

        const initialTheatre =
          availableTheatres.find(
            (theatre) => theatre.id === savedTheatreId
          ) ?? availableTheatres[0] ?? null

        setSelectedTheatre(initialTheatre)

        if (initialTheatre) {
          localStorage.setItem(storageKey, initialTheatre.id)
        } else {
          localStorage.removeItem(storageKey)
        }
      } catch (err) {
        console.error('Error fetching theatres:', err)

        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load your theatres.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void fetchTheatres()

    return () => {
      active = false
    }
  }, [user?.id, authLoading])

  const selectTheatre = (theatreId: string) => {
    const theatre = theatres.find(
      (item) => item.id === theatreId
    )

    if (!theatre || !user) return

    setSelectedTheatre(theatre)

    localStorage.setItem(
      `cinebook:selected-theatre:${user.id}`,
      theatre.id
    )
  }

  return (
    <TheatreContext.Provider
      value={{
        theatres,
        selectedTheatre,
        loading,
        error,
        selectTheatre,
      }}
    >
      {children}
    </TheatreContext.Provider>
  )
}

export function useTheatre() {
  const context = useContext(TheatreContext)

  if (!context) {
    throw new Error(
      'useTheatre must be used inside TheatreProvider'
    )
  }

  return context
}
