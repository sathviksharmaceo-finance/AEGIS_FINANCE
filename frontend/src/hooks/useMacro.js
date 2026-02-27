import { useState, useEffect } from 'react'
import { getMacroPulse } from '../api/aegis'

export function useMacro() {
  const [macro, setMacro] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetch = async () => {
    try {
      const { data } = await getMacroPulse()
      setMacro(data)
    } catch {
      // silently fail — show last known data
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch()
    const interval = setInterval(fetch, 60_000) // refresh every 60s
    return () => clearInterval(interval)
  }, [])

  return { macro, loading }
}
