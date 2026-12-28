const [KB, MB] = [1_000, 1_000_000]

/** Tells apart files of the same name. The title has every byte, since two can be very close. */
export function FileSize({ bytes }: { bytes: number }) {
  return (
    <p className="file-size" title={`${bytes.toLocaleString('en-AU')} bytes`}>
      {describe(bytes)}
    </p>
  )
}

function describe(bytes: number): string {
  return bytes < MB ? `${Math.ceil(bytes / KB)} KB` : `${(bytes / MB).toFixed(2)} MB`
}
