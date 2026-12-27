interface AlbumHeaderProps {
  name: string
  hasAlbumsLink: boolean
}

export function AlbumHeader({ name, hasAlbumsLink }: AlbumHeaderProps) {
  return (
    <header>
      <h1>{name}</h1>
      {hasAlbumsLink && <a href="/">Choose another album</a>}
    </header>
  )
}
