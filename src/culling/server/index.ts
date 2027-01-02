/*
 * PageServer
 *   +--> shared/server.RequestGuard
 *   +--> PageFileReader --> shared/server.StaticFiles --> [Built page files]
 *   +--> ApiRouter
 *   +--> AnswerLogger
 * ApiRouter
 *   +--> AlbumController, PhotoController, AlbumAddController, AlbumRemovalController
 *   +--> CropController, WeeklyPicksController
 *
 * Albums and marks:
 *
 * AlbumController
 *   +--> MarkRepository, PhotoMover
 *   +--> shared/immich.AlbumReader --> [Immich API]
 *   +--> immich.OtherAlbumsReader, immich.AssetTrasher --> [Immich API]
 *   +--> photo-ids.PhotoIdRepository --> [State folder]
 * PhotoController
 *   +--> MarkRepository, MoveUndoer
 *   +--> immich.FavouriteRepository, shared/immich.ImageReader --> [Immich API]
 *   +--> photo-ids.PhotoIdRepository --> [State folder]
 * MarkRepository
 *   +--> FavouritePickRepository
 *   +--> shared/immich.TagRepository --> [Immich API]
 * FavouritePickRepository
 *   +--> immich.FavouriteRepository --> [Immich API]
 *   +--> photo-ids.PhotoIdRepository --> [State folder]
 *
 * Moves to the trash and the archive:
 *
 * PhotoMover
 *   +--> PhotoTrasher, PhotoArchiver, MarkRepository
 *   +--> immich.ArchiveRepository --> [Immich API]
 * MoveUndoer --> PhotoTrasher, PhotoArchiver, MarkRepository
 * PhotoTrasher --> immich.AssetTrasher, shared/immich.AlbumReader --> [Immich API]
 * PhotoArchiver
 *   +--> MarkRepository
 *   +--> immich.ArchiveRepository --> [Immich API]
 *
 * Adding to albums:
 *
 * AlbumAddController
 *   +--> AlbumAdder, RecentAlbumRepository
 *   +--> immich.AddableAlbumReader --> [Immich API]
 * AlbumAdder
 *   +--> RecentAlbumRepository --> [State folder]
 *   +--> immich.AlbumWriter --> [Immich API]
 * AlbumRemovalController --> AlbumRemover --> immich.AlbumWriter --> [Immich API]
 *
 * Crops:
 *
 * CropController --> CropService --> CropSourceReader, PhotoEditor, PhotoReplacer
 * CropSourceReader --> immich.AssetReader, immich.EditRepository --> [Immich API]
 * PhotoEditor
 *   +--> RedrawWaiter --> immich.AssetReader --> [Immich API]
 *   +--> immich.EditRepository --> [Immich API]
 * PhotoReplacer
 *   +--> LevelledPhotoMaker, NewPhotoRepository
 *   +--> DetailsCopier, OriginalRetirer
 * LevelledPhotoMaker
 *   +--> immich.WholePictureReader --> [Immich API]
 *   +--> levelling.LevelledFile
 * NewPhotoRepository
 *   +--> immich.AssetUploader, immich.AssetReader, immich.AssetTrasher --> [Immich API]
 * DetailsCopier
 *   +--> MarkRepository
 *   +--> immich.AddableAlbumReader, immich.AlbumWriter --> [Immich API]
 *   +--> photo-ids.PhotoIdRepository --> [State folder]
 * OriginalRetirer
 *   +--> MarkRepository
 *   +--> immich.ArchiveRepository, immich.AssetReader, immich.AlbumWriter --> [Immich API]
 *
 * Weekly picks:
 *
 * WeeklyPicksController --> WeeklyPicksReader --> ScreenshotReader, PickMerger
 * ScreenshotReader
 *   +--> shared/immich.ImageReader --> [Immich API]
 *   +--> shared/mistral.MistralRequestSender --> [Mistral API]
 * PickMerger --> shared/mistral.MistralRequestSender --> [Mistral API]
 */
export { AlbumAdder } from './album-adds/album-adder'
export { AlbumRemover } from './album-adds/album-remover'
export { RecentAlbumRepository } from './album-adds/recent-album-repository'
export { CropService } from './crops/crop-service'
export { CropSourceReader } from './crops/crop-source-reader'
export { PhotoEditor } from './crops/photo-editor'
export { RedrawWaiter } from './crops/redraw-waiter'
export { DetailsCopier } from './crops/replacing/details-copier'
export { LevelledPhotoMaker } from './crops/replacing/levelled-photo-maker'
export { NewPhotoRepository } from './crops/replacing/new-photo-repository'
export { OriginalRetirer } from './crops/replacing/original-retirer'
export { PhotoReplacer } from './crops/replacing/photo-replacer'
export { ApiRouter } from './controllers/api-router'
export type { ApiServices } from './controllers/route'
export { FavouritePickRepository } from './favourite-pick-repository'
export { MarkRepository } from './mark-repository'
export { CULL_TAG, PICK_TAG } from './mark-tags'
export { MoveUndoer } from './moves/move-undoer'
export { PhotoArchiver } from './moves/photo-archiver'
export { PhotoTrasher } from './moves/photo-trasher'
export { PageFileReader } from './page-file-reader'
export { PageServer } from './page-server'
export { PhotoMover } from './moves/photo-mover'
export { PAGE_PORT, ServerConfig } from './server-config'
export { WEEKLY_PICKS_PATH } from './controllers/weekly-picks-controller'
export { PickMerger } from './weekly-picks/pick-merger'
export { ScreenshotReader } from './weekly-picks/screenshot-reader'
export { WeeklyPicksReader } from './weekly-picks/weekly-picks-reader'
