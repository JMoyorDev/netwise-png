import { useEffect, useRef, useCallback } from 'react'

const ACTIVITY_EVENTS = [
  'mousemove', 'mousedown', 'keydown',
  'touchstart', 'touchmove', 'scroll', 'wheel', 'click',
]

/**
 * useIdleTimer
 *
 * Tracks user inactivity and fires two callbacks:
 *   onWarn    — fired when the user has been idle for `warnAfterMs`
 *   onTimeout — fired when the user has been idle for `timeoutMs`
 *
 * Any user activity resets both timers and calls `onActivity` so the
 * parent can dismiss a warning modal if the user interacts before the
 * timeout fires.
 *
 * @param {object} opts
 * @param {number}   opts.timeoutMs    Total idle ms before session lock  (default 15 min)
 * @param {number}   opts.warnAfterMs  Idle ms before warning modal shown (default 13 min)
 * @param {function} opts.onWarn       Called when warn threshold reached
 * @param {function} opts.onTimeout    Called when timeout threshold reached
 * @param {function} opts.onActivity   Called when user activity resets the timer
 * @param {boolean}  opts.enabled      Set false to disable (e.g. logged-out state)
 */
export default function useIdleTimer({
  timeoutMs   = 15 * 60 * 1000,
  warnAfterMs = 13 * 60 * 1000,
  onWarn      = () => {},
  onTimeout   = () => {},
  onActivity  = () => {},
  enabled     = true,
} = {}) {
  const warnTimer    = useRef(null)
  const timeoutTimer = useRef(null)
  const warned       = useRef(false)

  const clearTimers = useCallback(() => {
    clearTimeout(warnTimer.current)
    clearTimeout(timeoutTimer.current)
  }, [])

  const resetTimers = useCallback(() => {
    clearTimers()
    warned.current = false

    warnTimer.current = setTimeout(() => {
      warned.current = true
      onWarn()
    }, warnAfterMs)

    timeoutTimer.current = setTimeout(() => {
      onTimeout()
    }, timeoutMs)
  }, [clearTimers, onWarn, onTimeout, warnAfterMs, timeoutMs])

  const handleActivity = useCallback(() => {
    if (!enabled) return
    // Only reset and call onActivity if timers were already running
    // (avoids spamming onActivity on every mouse move after lock)
    if (warned.current) {
      onActivity()
    }
    resetTimers()
  }, [enabled, onActivity, resetTimers])

  useEffect(() => {
    if (!enabled) {
      clearTimers()
      return
    }

    // Start timers on mount
    resetTimers()

    // Attach activity listeners (passive for scroll/touch perf)
    ACTIVITY_EVENTS.forEach(ev =>
      window.addEventListener(ev, handleActivity, { passive: true })
    )

    return () => {
      clearTimers()
      ACTIVITY_EVENTS.forEach(ev =>
        window.removeEventListener(ev, handleActivity)
      )
    }
  }, [enabled, resetTimers, handleActivity, clearTimers])

  return { resetTimers }
}
