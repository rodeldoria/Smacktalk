import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null

  // Actions
  setUser: (user: User | null) => void
  signUp: (email: string, password: string) => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
  initialize: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      error: null,

      setUser: (user) => set({
        user,
        isAuthenticated: !!user,
        isLoading: false
      }),

      signUp: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const { data, error } = await supabase.auth.signUp({
            email,
            password,
          })
          if (error) throw error
          set({
            user: data.user,
            isAuthenticated: !!data.user,
            isLoading: false
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to sign up'
          set({ error: message, isLoading: false })
          throw err
        }
      },

      signIn: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
          })
          if (error) throw error
          set({
            user: data.user,
            isAuthenticated: !!data.user,
            isLoading: false
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to sign in'
          set({ error: message, isLoading: false })
          throw err
        }
      },

      signOut: async () => {
        set({ isLoading: true, error: null })
        try {
          const { error } = await supabase.auth.signOut()
          if (error) throw error
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false
          })
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to sign out'
          set({ error: message, isLoading: false })
          throw err
        }
      },

      initialize: async () => {
        try {
          const { data: { session } } = await supabase.auth.getSession()
          set({
            user: session?.user ?? null,
            isAuthenticated: !!session?.user,
            isLoading: false
          })

          // Listen for auth changes
          supabase.auth.onAuthStateChange((_event, session) => {
            set({
              user: session?.user ?? null,
              isAuthenticated: !!session?.user
            })
          })
        } catch {
          set({ isLoading: false })
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user }),
    }
  )
)
