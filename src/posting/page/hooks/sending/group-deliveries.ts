import type { DeliveryView } from '../../../wire/models/delivery-view'
import type { GroupDelivery } from '../../../wire/models/group-delivery'
import type { PostsView } from '../../../wire/models/posts-view'

/** How far each group has come, as the server told it last. */
export class GroupDeliveries {
  private readonly byPostId: ReadonlyMap<number, DeliveryView>

  constructor(deliveries: readonly GroupDelivery[]) {
    this.byPostId = new Map(deliveries.map(({ postId, delivery }) => [postId, delivery]))
  }

  /** False once a group of the view was published, or changed its state otherwise. */
  hasStatesOf({ groups }: PostsView): boolean {
    return groups.every(({ postId, delivery }) => this.find(postId)?.state === delivery?.state)
  }

  layOver(view: PostsView): PostsView {
    const groups = view.groups.map((group) => ({ ...group, delivery: this.find(group.postId) }))
    return { ...view, groups }
  }

  private find(postId: number): DeliveryView | null {
    return this.byPostId.get(postId) ?? null
  }
}
