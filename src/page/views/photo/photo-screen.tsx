import type { MouseEventHandler } from 'react'
import { useCropping } from '../../hooks/photo/use-cropping'
import type { PhotoViewPorts } from '../../hooks/photo/use-photo-view'
import { CropView } from '../crop/crop-view'
import { PhotoView } from './photo-view'

interface PhotoScreenProps extends Omit<PhotoViewPorts, 'onCrop'> {
  onPhotoMenu?: MouseEventHandler
}

/** One photo, or the crop tool on it. Each has keys of its own. */
export function PhotoScreen(props: PhotoScreenProps) {
  const { isCropping, open, close } = useCropping()
  const { api, session, photo } = props
  if (isCropping) return <CropView {...{ api, session, photo }} onClose={close} />
  return <PhotoView {...props} onCrop={open} />
}
