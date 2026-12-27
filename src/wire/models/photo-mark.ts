/** A photo has one mark at most, so culling a pick unpicks it. */
export type PhotoMark = 'picked' | 'culled' | 'to-archive' | 'none'

/** The marks a button or key adds, or takes off a photo that has it. */
export type ToggledMark = Exclude<PhotoMark, 'none'>
