import Cropper from 'react-easy-crop'
import { PageApi } from '../../../page-api'
import type { Photo } from '../../../../shared/wire/models/photo'
import { useOutsideTilt } from '../../hooks/crop/dragging/use-outside-tilt'
import { type CropStagePorts, useCropStage } from '../../hooks/crop/use-crop-stage'
import { FrameCorners } from './frame-corners'

interface CropStageProps extends CropStagePorts {
  photo: Photo
  /** The photo's own ID, or that of the original an earlier crop was made from. */
  pictureId: string
  isSaving: boolean
  /** Whether what the crop cuts off is black, not dimmed. */
  isLightsOut: boolean
}

/** The photo behind the frame. */
export function CropStage({ photo, pictureId, isSaving, isLightsOut, ...ports }: CropStageProps) {
  const { areaRef, frameSize, isLoaded, setMedia, placed, gestures, isTilting } =
    useCropStage(ports)
  const { width, height } = frameSize
  const tiltHandlers = useOutsideTilt({ ...ports, areaRef, frameSize })
  return (
    <div
      className={isLightsOut ? 'crop-stage lights-out' : 'crop-stage'}
      ref={areaRef}
      {...tiltHandlers}
    >
      {width > 0 && (
        <Cropper
          // The library misses a new size that comes with a new zoom.
          key={`${width} ${height}`}
          image={PageApi.getWholePreviewUrl(pictureId)}
          mediaProps={{ alt: photo.fileName, decoding: 'sync' }}
          style={{ mediaStyle: isLoaded ? {} : { visibility: 'hidden' } }}
          cropSize={frameSize}
          classes={{ cropAreaClassName: isTilting ? 'tilting' : '' }}
          setMediaSize={setMedia}
          restrictPosition={false}
          // Its own keys would move the photo, where the tool has others.
          cropperProps={{ tabIndex: -1, onKeyDown: () => {} }}
          disableAutomaticStylesInjection
          {...placed}
          {...gestures}
        />
      )}
      {isLoaded && !isSaving && <FrameCorners {...ports} frameSize={frameSize} />}
    </div>
  )
}
