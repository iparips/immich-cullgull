import type { ReactNode } from 'react'

const PAGES = [{ name: 'Groups', href: '#/groups' }]

/** A link to each page. Every address leads to the one there is, so it is always the current one. */
export function PageBar(): ReactNode {
  return (
    <nav aria-label="Pages">
      {PAGES.map(({ name, href }) => (
        <a key={href} href={href} aria-current="page">
          {name}
        </a>
      ))}
    </nav>
  )
}
