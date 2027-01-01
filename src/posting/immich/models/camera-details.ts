/** An interface, since ESLint allows a constructor four parameters. */
export interface CameraDetails {
  readonly make: string | null
  readonly model: string | null
  readonly lensModel: string | null
  readonly fNumber: number | null
  /** As Immich writes it, such as 1/250. */
  readonly exposureTime: string | null
  readonly iso: number | null
  readonly focalLength: number | null
}
