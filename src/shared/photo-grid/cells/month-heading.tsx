/** Spans the columns, before the month's first photo. */
export function MonthHeading({ label }: { label: string }) {
  return (
    <li className="month-heading">
      <h2>{label}</h2>
    </li>
  )
}
