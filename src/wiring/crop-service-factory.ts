import { AssetReader, EditRepository, type ImmichRequestSender } from '../immich'
import { CropService, CropSourceReader, PhotoEditor, RedrawWaiter } from '../server'

export class CropServiceFactory {
  static build(sender: ImmichRequestSender): CropService {
    const assetReader = new AssetReader(sender)
    const editRepository = new EditRepository(sender)
    return new CropService(
      new CropSourceReader(assetReader, editRepository),
      new PhotoEditor(editRepository, new RedrawWaiter(assetReader)),
    )
  }
}
