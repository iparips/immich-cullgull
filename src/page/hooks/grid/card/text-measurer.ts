export class TextMeasurer {
  private static readonly canvas = document.createElement('canvas')

  /** In pixels. Infinity where there is no canvas, so that nothing seems to fit. */
  static measure(text: string, font: string): number {
    const context = TextMeasurer.canvas.getContext('2d')
    if (!context) return Infinity
    context.font = font
    return context.measureText(text).width
  }
}
