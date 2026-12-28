const SUFFIX = '-cropped'
const ENDING = /\.[^.]+$/
const CROPPED_BEFORE = new RegExp(`${SUFFIX}(?:-(\\d+))?$`)

export class CroppedName {
  static build(fileName: string): string {
    const name = fileName.replace(ENDING, '')
    const match = CROPPED_BEFORE.exec(name)
    if (!match) return `${name}${SUFFIX}.jpg`
    const count = Number(match[1] ?? 1)
    return `${name.slice(0, match.index)}${SUFFIX}-${count + 1}.jpg`
  }
}
