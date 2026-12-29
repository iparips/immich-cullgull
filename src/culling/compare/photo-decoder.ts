import { DecodedPhoto } from './decoded-photo'
import type { Size } from './size'

export class PhotoDecoder {
  /** Opens a file no larger than the size given. Rejects when the browser cannot open it. */
  static async decode(file: Blob, size: Size): Promise<DecodedPhoto> {
    const full = await PhotoDecoder.shrinkWhenLarger(await createImageBitmap(file), size)
    const half = await PhotoDecoder.resize(full, {
      width: Math.ceil(full.width / 2),
      height: Math.ceil(full.height / 2),
    })
    return new DecodedPhoto(PhotoDecoder.moveToCanvas(full), PhotoDecoder.moveToCanvas(half))
  }

  private static async shrinkWhenLarger(bitmap: ImageBitmap, size: Size): Promise<ImageBitmap> {
    if (bitmap.width <= size.width) return bitmap
    const smaller = await PhotoDecoder.resize(bitmap, size)
    bitmap.close()
    return smaller
  }

  private static resize(bitmap: ImageBitmap, { width, height }: Size): Promise<ImageBitmap> {
    return createImageBitmap(bitmap, {
      resizeWidth: width,
      resizeHeight: height,
      resizeQuality: 'high',
    })
  }

  /** Transfers the pixels, where drawing them would hold a second copy. */
  private static moveToCanvas(bitmap: ImageBitmap): HTMLCanvasElement {
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const context = canvas.getContext('bitmaprenderer') as ImageBitmapRenderingContext
    context.transferFromImageBitmap(bitmap)
    return canvas
  }
}
