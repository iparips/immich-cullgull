import { useState } from 'react'
import type { Photo } from '../../wire/models/photo'
import type { GridImageSize } from '../thumbnails/thumbnail-size'

/** Each page's server has its own addresses for pictures. */
export type GetImageUrlFn = (photo: Photo, size: GridImageSize) => string

interface CellImageProps {
  photo: Photo
  imageSize: GridImageSize
  getImageUrlFn: GetImageUrlFn
}

/** The browser would go on loading it, holding up the thumbnails now on screen. */
function cancelLoadOnRemoval(image: HTMLImageElement) {
  return () => image.removeAttribute('src')
}

/** The thumbnail, with the preview over it once that has loaded. */
export function CellImage({ photo, imageSize, getImageUrlFn }: CellImageProps) {
  return (
    <div className="cell-image">
      <img
        ref={cancelLoadOnRemoval}
        src={getImageUrlFn(photo, 'thumbnail')}
        alt={photo.fileName}
        loading="lazy"
        // A press that moves slightly would start a drag, and the click would be lost.
        draggable={false}
      />
      {imageSize === 'preview' && (
        // An edited photo starts again, so that its thumbnail shows until the new preview loads.
        <PreviewImage key={photo.pictureVersion} photo={photo} getImageUrlFn={getImageUrlFn} />
      )}
    </div>
  )
}

function PreviewImage({ photo, getImageUrlFn }: Omit<CellImageProps, 'imageSize'>) {
  const [isLoaded, setIsLoaded] = useState(false)
  return (
    <img
      ref={cancelLoadOnRemoval}
      className={isLoaded ? 'preview' : 'preview loading'}
      src={getImageUrlFn(photo, 'preview')}
      // The thumbnail names the photo.
      alt=""
      loading="lazy"
      fetchPriority="low"
      draggable={false}
      onLoad={() => setIsLoaded(true)}
    />
  )
}
