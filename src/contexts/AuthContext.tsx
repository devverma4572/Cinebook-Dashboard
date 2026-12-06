
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'

interface AuthContextType {
  user: User | null
  session: Session | null
  loading: boolean
  signUp: (
    fullName: string,
    email: string,
    password: string
  ) => Promise<{ error: Error | null }>
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null }>
  signOut: () => Promise<{ error: Error | null }>
  isPlatformAdmin: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession)
        setLoading(false)
      }
    })

    const initializeSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Session error:', error.message)
      }

      if (mounted) {
        setSession(data.session)
        setLoading(false)
      }
    }

    void initializeSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const signUp = async (
    fullName: string,
    email: string,
    password: string
  ): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      })

      return { error }
    } catch (err) {
      return {
        error: err instanceof Error
          ? err
          : new Error('Unable to create account. Please try again.'),
      }
    }
  }

  const signIn = async (
    email: string,
    password: string
  ): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      })

      return { error }
    } catch (err) {
      return {
        error: err instanceof Error
          ? err
          : new Error('Unable to sign in. Please try again.'),
      }
    }
  }

  const signOut = async (): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.auth.signOut()
      return { error }
    } catch (err) {
      return {
        error: err instanceof Error
          ? err
          : new Error('Unable to sign out. Please try again.'),
      }
    }
  }

  const isPlatformAdmin = async (): Promise<boolean> => {
    try {
      const { data, error } = await supabase.rpc('is_platform_admin')

      if (error) {
        console.error('Platform admin check failed:', error.message)
        return false
      }

      return data === true
    } catch (err) {
      console.error('Platform admin check failed:', err)
      return false
    }
  }

  const value: AuthContextType = {
    user: session?.user ?? null,
    session,
    loading,
    signUp,
    signIn,
    signOut,
    isPlatformAdmin,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}
