import { useEffect, useRef, useState } from 'react'
import type { AlbumAddress } from '../../address/album-address'
import { BrowserHistory } from '../../address/browser-history'

const RETRY_MS = 1000

interface ShownAddress {
  /** Null for the list of albums. */
  address: AlbumAddress | null
  /** Why another address was replaced by this one. */
  notice: string | null
  /** Goes up on push and on going back or forward, but not on replace. */
  step: number
}

export interface PageNavigation extends ShownAddress {
  push: (address: AlbumAddress | null) => void
  /** Does nothing once another step shows. */
  pushFrom: (step: number, address: AlbumAddress) => void
  replace: (address: AlbumAddress | null, notice?: string) => void
}

export interface AlbumNavigation extends PageNavigation {
  address: AlbumAddress
}

/** The address decides what the page shows, and the browser's history holds every one shown. */
export function usePageAddress(): PageNavigation {
  const { shown, latestRef, show } = useShownAddress()
  const showNextStep = (address: AlbumAddress | null) =>
    show({ address, notice: null, step: latestRef.current.step + 1 })
  const push = (address: AlbumAddress | null) => {
    BrowserHistory.push(address)
    showNextStep(address)
  }
  const pushFrom = (step: number, address: AlbumAddress) => {
    if (latestRef.current.step === step) push(address)
  }
  const replace = (address: AlbumAddress | null, notice: string | null = null) => {
    BrowserHistory.replace(address)
    show({ ...latestRef.current, address, notice })
  }
  useBackAndForward(() => showNextStep(BrowserHistory.readAddress()))
  useDroppedStep(shown)
  return { ...shown, push, pushFrom, replace }
}

/** The ref has the latest even for a caller of an older render, such as a delete that ends late. */
function useShownAddress() {
  const [shown, setShown] = useState<ShownAddress>(() => ({
    address: BrowserHistory.readAddress(),
    notice: null,
    step: 0,
  }))
  const latestRef = useRef(shown)
  const show = (next: ShownAddress) => {
    latestRef.current = next
    setShown(next)
  }
  return { shown, latestRef, show }
}

function useBackAndForward(onMoveFn: () => void) {
  useEffect(() => {
    // The grid finds its own place.
    window.history.scrollRestoration = 'manual'
    window.addEventListener('popstate', onMoveFn)
    return () => window.removeEventListener('popstate', onMoveFn)
  }, [])
}

/** Chrome drops steps after 200 in about 10 seconds, as while an arrow key is held down. */
function useDroppedStep({ address }: ShownAddress) {
  useEffect(() => {
    if (BrowserHistory.isAt(address)) return
    const timer = setInterval(() => {
      if (BrowserHistory.isAt(address)) clearInterval(timer)
      else BrowserHistory.push(address)
    }, RETRY_MS)
    return () => clearInterval(timer)
  }, [address])
}
