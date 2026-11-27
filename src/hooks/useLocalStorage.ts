import { useEffect, useState } from 'react'

const PREFIX = 'josephite-one:v2:'
const LEGACY_PREFIX = 'josephite-one:v1:'

// Earlier builds stored sample records under the v1 prefix. Remove them so they never reappear.
try { Object.keys(localStorage).filter((k) => k.startsWith(LEGACY_PREFIX)).forEach((k) => localStorage.removeItem(k)) } catch { /* storage unavailable */ }

/** Persists state in localStorage. Swap this hook for API calls when a real backend is added. */
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(PREFIX + key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)) } catch { /* storage unavailable */ }
  }, [key, value])
  return [value, setValue] as const
}

export function clearAppStorage() {
  Object.keys(localStorage).filter((k) => k.startsWith(PREFIX)).forEach((k) => localStorage.removeItem(k))
}
