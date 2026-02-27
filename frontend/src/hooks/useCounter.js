import { useState, useEffect, useRef } from 'react'

export function useCounter(target, duration = 600, decimals = 1) {
  const [value, setValue] = useState(0)
  const startTime = useRef(null)
  const raf = useRef(null)

  useEffect(() => {
    if (!target && target !== 0) return

    const easeOut = (t) => 1 - Math.pow(1 - t, 3)

    const animate = (timestamp) => {
      if (!startTime.current) startTime.current = timestamp
      const elapsed = timestamp - startTime.current
      const progress = Math.min(elapsed / duration, 1)
      setValue(parseFloat((target * easeOut(progress)).toFixed(decimals)))
      if (progress < 1) raf.current = requestAnimationFrame(animate)
    }

    raf.current = requestAnimationFrame(animate)
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current)
      startTime.current = null
    }
  }, [target, duration, decimals])

  return value
}
