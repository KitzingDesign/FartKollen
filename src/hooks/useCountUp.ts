import { useEffect, useRef, useState } from 'react'

// Animates from the previous value to a new target whenever it changes —
// reinforces "earning" on stat readouts (XP, streak, distance) rather than
// having numbers just snap to their new value.
export function useCountUp(target: number, durationMs = 800): number {
  const [value, setValue] = useState(target)
  // Tracks the currently-displayed number at all times (updated every tick),
  // not just on natural completion — otherwise interrupting an in-flight
  // animation with a new target (e.g. switching sport mid-count) restarts
  // from a stale baseline and can leave the display stuck between values.
  const valueRef = useRef(target)

  useEffect(() => {
    const from = valueRef.current
    if (from === target) return

    let frame: number
    const start = performance.now()

    function tick(now: number) {
      const elapsed = now - start
      const progress = Math.min(1, elapsed / durationMs)
      const eased = 1 - (1 - progress) ** 3
      const next = Math.round(from + (target - from) * eased)
      valueRef.current = next
      setValue(next)

      if (progress < 1) {
        frame = requestAnimationFrame(tick)
      }
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs])

  return value
}
