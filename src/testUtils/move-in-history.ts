import { act } from '@testing-library/react'

/** Goes back with -1 and forward with 1, and waits until the page has followed. */
export function moveInHistory(steps: number): Promise<void> {
  return act(async () => {
    const moved = new Promise((resolveFn) =>
      window.addEventListener('popstate', resolveFn, { once: true }),
    )
    window.history.go(steps)
    await moved
  })
}
