/** Its clicks are handled by the list the photo is in, which reads data-action. */
export function FavouriteButton({ isFavourite }: { isFavourite: boolean }) {
  return (
    <button
      data-action="favourite"
      aria-pressed={isFavourite}
      aria-label="Favourite"
      title="Favourite in Immich"
    >
      {isFavourite ? '★' : '☆'}
    </button>
  )
}
