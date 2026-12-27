interface MarkButtonsProps {
  isPicked: boolean
  isCulled: boolean
}

/** Clicks are handled by the list the photo is in, which reads data-action. */
export function MarkButtons({ isPicked, isCulled }: MarkButtonsProps) {
  return (
    <>
      <button data-action="pick" aria-pressed={isPicked}>
        {isPicked ? 'Picked' : 'Pick'}
      </button>
      <button data-action="cull" aria-pressed={isCulled}>
        {isCulled ? 'Culled' : 'Cull'}
      </button>
    </>
  )
}
