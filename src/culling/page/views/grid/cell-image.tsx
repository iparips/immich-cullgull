import { useState } from 'react'
import { PageApi } from '../../../page-api'
import type { Photo } from '../../../../shared/wire/models/photo'
import type { GridImageSize } from '../../hooks/grid/thumbnails/thumbnail-size'

interface CellImageProps {
  photo: Photo
  imageSize: GridImageSize
}

/** The browser would go on loading it, holding up the thumbnails now on screen. */
function cancelLoadOnRemoval(image: HTMLImageElement) {
  return () => image.removeAttribute('src')
}

/** The thumbnail, with the preview over it once that has loaded. */
export function CellImage({ photo, imageSize }: CellImageProps) {
  return (
    <div className="cell-image">
      <img
        ref={cancelLoadOnRemoval}
        src={PageApi.getImageUrl(photo, 'thumbnail')}
        alt={photo.fileName}
        loading="lazy"
        // A press that moves slightly would start a drag, and the click would be lost.
        draggable={false}
      />
      {imageSize === 'preview' && (
        // An edited photo starts again, so that its thumbnail shows until the new preview loads.
        <PreviewImage key={photo.pictureVersion} photo={photo} />
      )}
    </div>
  )
}

function PreviewImage({ photo }: { photo: Photo }) {
  const [isLoaded, setIsLoaded] = useState(false)
  return (
    <img
      ref={cancelLoadOnRemoval}
      className={isLoaded ? 'preview' : 'preview loading'}
      src={PageApi.getImageUrl(photo, 'preview')}
      // The thumbnail names the photo.
      alt=""
      loading="lazy"
      fetchPriority="low"
      draggable={false}
      onLoad={() => setIsLoaded(true)}
    />
  )
}
