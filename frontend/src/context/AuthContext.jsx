import { createContext, useContext, useEffect, useState } from 'react'
import { assertSupabaseReady, supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)
const PRODUCTION_API_URL = 'https://netwise-png-api.onrender.com'

function getApiUrl() {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim()
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

  if (configuredUrl && (isLocalhost || !/localhost|127\.0\.0\.1/.test(configuredUrl))) {
    return configuredUrl.replace(/\/$/, '')
  }

  return isLocalhost ? (configuredUrl || 'http://localhost:3001') : PRODUCTION_API_URL
}

function formatAuthError(error, fallbackMessage) {
  const message = error?.message || ''

  if (/Failed to fetch|ERR_NAME_NOT_RESOLVED|network|fetch/i.test(message)) {
    return 'Unable to reach Supabase Auth. Check your internet connection and verify the Supabase project URL in frontend/.env.'
  }

  if (/Invalid API key|api key|not found|404/i.test(message)) {
    return 'Supabase credentials look invalid. Update the frontend/.env file with the correct project URL and anon key.'
  }

  return message || fallbackMessage
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // Fetch extended profile (role, full_name) from profiles table
  async function fetchProfile(userId) {
    if (!userId) {
      setProfile(null)
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (!error) {
      setProfile(data)
      return
    }

    // Some OAuth sign-ins can arrive before the profile row exists.
    // Create a fallback row so the rest of the app still behaves normally.
    if (error.code === 'PGRST116' || error.message?.includes('No rows found')) {
      const { data: userData } = await supabase.auth.getUser()
      if (userData?.user) {
        await supabase.from('profiles').upsert(
          {
            id: userData.user.id,
            email: userData.user.email ?? '',
            full_name: userData.user.user_metadata?.full_name || userData.user.user_metadata?.name || '',
            role: 'user',
          },
          { onConflict: 'id' }
        )

        const { data: retryData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single()

        if (retryData) setProfile(retryData)
      }
    }
  }

  useEffect(() => {
    setUser(null)
    setProfile(null)
    setLoading(true)

    async function initializeAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchProfile(session.user.id)
      }
      setLoading(false)
    }

    initializeAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setUser(session?.user ?? null)
        if (session?.user) {
          await fetchProfile(session.user.id)
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  async function signUp(email, password, fullName) {
    assertSupabaseReady()
    try {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) throw error

      // Insert profile row
      if (data.user) {
        await supabase.from('profiles').insert({
          id: data.user.id,
          email,
          full_name: fullName,
          role: 'user',
        })
      }
      return data
    } catch (error) {
      throw new Error(formatAuthError(error, 'Sign up failed. Please try again.'))
    }
  }

  async function signIn(email, password, remember = true) {
    assertSupabaseReady()
    try {
      // If "remember me" is off, clear any existing persisted session first
      // so the new session lives only in memory for this tab.
      if (!remember) {
        await supabase.auth.signOut()
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      // If not remembering, immediately remove the persisted token from localStorage
      // so a fresh tab won't auto-login. The current tab keeps the in-memory session.
      if (!remember) {
        try {
          const keys = Object.keys(localStorage).filter(k => k.startsWith('sb-'))
          keys.forEach(k => localStorage.removeItem(k))
        } catch { /* ignore */ }
      }
      return data
    } catch (error) {
      throw new Error(formatAuthError(error, 'Login failed. Please check your credentials.'))
    }
  }

  async function signInWithGoogle(redirectTo = '/dashboard', promptAccountSelection = false) {
    assertSupabaseReady()
    const appUrl = (import.meta.env.VITE_APP_URL || window.location.origin).replace(/\/$/, '')
    const options = {
      redirectTo: `${appUrl}${redirectTo}`,
    }

    if (promptAccountSelection) {
      options.queryParams = { prompt: 'select_account' }
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options,
      })
      if (error) throw error
    } catch (error) {
      throw new Error(formatAuthError(error, 'Google sign-in failed. Please try again.'))
    }
  }

  async function signOut() {
    await supabase.auth.signOut()
  }

  // Sends a password reset email via Supabase
  async function resetPassword(email) {
    const appUrl = (import.meta.env.VITE_APP_URL || window.location.origin).replace(/\/$/, '')
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${appUrl}/reset-password`,
    })
    if (error) throw error
  }

  // Called on the reset-password page after user clicks the email link
  async function updatePassword(newPassword) {
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) throw error
  }

  async function getFreshSession() {
    const { data, error } = await supabase.auth.refreshSession()
    if (error) throw error
    if (!data.session) throw new Error('Your session has expired. Please sign in again.')
    return data.session
  }

  // Update display name and/or avatar_url via the backend API
  async function updateProfile(fields) {
    const API = getApiUrl()
    const session = await getFreshSession()
    const res = await fetch(`${API}/api/users/me`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(fields),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error || 'Failed to update profile.')
    }
    const updated = await res.json()
    setProfile(updated)
    return updated
  }

  // Upload an avatar image to Supabase Storage and return the public URL
  async function uploadAvatar(file) {
    await getFreshSession()
    const ext  = file.name.split('.').pop()
    const path = `${user.id}/avatar.${ext}`
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(path, file, { upsert: true, contentType: file.type })
    if (uploadError) throw uploadError

    const { data } = supabase.storage.from('avatars').getPublicUrl(path)
    // Bust the cache so the new image loads immediately
    return `${data.publicUrl}?t=${Date.now()}`
  }

  const isAdmin = profile?.role === 'admin'

  return (
    <AuthContext.Provider value={{ user, profile, loading, isAdmin, signUp, signIn, signInWithGoogle, signOut, resetPassword, updatePassword, updateProfile, uploadAvatar }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
