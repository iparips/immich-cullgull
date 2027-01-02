import { useState } from 'react'

interface Sending {
  isSending: boolean
  /** What the server refused last. */
  refusal: string | null
  run: (answer: Promise<void>) => void
}

/** Follows one request at a time to the server, and keeps why it refused. */
export function useSending(): Sending {
  const [isSending, setIsSending] = useState(false)
  const [refusal, setRefusal] = useState<string | null>(null)
  const run = (answer: Promise<void>) => {
    setRefusal(null)
    setIsSending(true)
    void answer
      .catch((error: Error) => setRefusal(error.message))
      .finally(() => setIsSending(false))
  }
  return { isSending, refusal, run }
}
