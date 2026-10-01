import { supabase } from './supabaseClient'

const PRODUCTION_API_URL = 'https://netwise-png-api.onrender.com'

function getApiUrl() {
  const configuredUrl = import.meta.env.VITE_API_URL?.trim()
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

  if (configuredUrl && (isLocalhost || !/localhost|127\.0\.0\.1/.test(configuredUrl))) {
    return configuredUrl.replace(/\/$/, '')
  }

  return isLocalhost ? (configuredUrl || 'http://localhost:3001') : PRODUCTION_API_URL
}

export async function apiRequest(path, { method = 'GET', body, ...options } = {}) {
  const { data: { session }, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) throw sessionError
  if (!session) throw new Error('Your session has expired. Please sign in again.')

  const response = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    method,
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...options.headers,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  })

  const result = response.status === 204 ? null : await response.json()
  if (!response.ok) throw new Error(result?.error || 'The request could not be completed.')
  return result
}