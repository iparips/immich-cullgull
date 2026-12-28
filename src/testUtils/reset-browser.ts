import { beforeEach } from 'vitest'

// Both carry over from one test to the next in a file. Tests of the server have no window.
beforeEach(() => {
  if (typeof window === 'undefined') return
  window.localStorage.clear()
  window.history.replaceState(null, '', '/')
})
