import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

/**
 * Fetches and exposes the current user's progress rows.
 * Returns a Map keyed by module_id for O(1) lookups.
 */
export function useProgress() {
  const { user } = useAuth()
  const [progressMap, setProgressMap] = useState(new Map())
  const [loading, setLoading]         = useState(true)

  const refresh = useCallback(async () => {
    if (!user) return
    const { data, error } = await supabase
      .from('progress')
      .select('*')
      .eq('user_id', user.id)

    if (!error && data) {
      setProgressMap(new Map(data.map(row => [row.module_id, row])))
    }
    setLoading(false)
  }, [user])

  useEffect(() => { refresh() }, [refresh])

  return { progressMap, loading, refresh }
}
