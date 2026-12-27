import { DecodedPhoto } from '../decoded-photo'

export function aCanvas(width: number, height = 1): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

export function aDecodedPhoto(width: number): DecodedPhoto {
  return new DecodedPhoto(aCanvas(width), aCanvas(width / 2))
}
