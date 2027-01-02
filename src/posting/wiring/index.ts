/*
 * PostingServerFactory
 *   +--> PostServicesFactory
 *   +--> store.PostingSchema --> [Posting database]
 *   +--> secrets.TokenCipher --> [Key file]
 *   +--> accounts.AccountConnector --> [Pixelfed API], [Posting database], [Key file]
 *   +--> server.PostingServer
 *          --> [Immich API], [Mistral API], [Pixelfed API], [Posting database]
 *          --> [Key file], [Prepared pictures folder], [Built page files]
 * PostServicesFactory
 *   +--> groups.GroupChanger --> [Immich API], [Posting database]
 *   +--> groups.GroupRefresher --> [Immich API], [Pixelfed API], [Posting database]
 *   +--> photos.PreparedPhotoReader --> [Immich API], [Prepared pictures folder]
 *   +--> posts-view.PostsViewReader --> [Posting database]
 *   +--> ImmichReadersFactory, StoresFactory
 *   +--> PublishingFactory, DraftingFactory, ScheduleFactory
 * ImmichReadersFactory
 *   +--> immich.GroupReader, immich.GroupTagger --> [Immich API]
 * StoresFactory
 *   +--> QueueFactory
 *          --> queue.QueueReconciler, queue.QueueViewReader, queue.QueueSwitch
 *          --> [Posting database]
 *   +--> groups.PostRepository, deliveries.DeliveryRepository --> [Posting database]
 *   +--> suggestions.TextRepository, settings.SuggestionSettings --> [Posting database]
 * DraftingFactory
 *   +--> drafting.GroupDrafter
 *          --> [Immich API], [Mistral API], [Pixelfed API], [Posting database]
 *          --> [Key file], [Prepared pictures folder]
 * ScheduleFactory
 *   +--> schedule.QueueApprover --> [Posting database]
 *   +--> schedule.SchedulePulse
 *          --> [Immich API], [Pixelfed API], [Posting database]
 *          --> [Key file], [Prepared pictures folder]
 * PublishingFactory
 *   +--> publishing.ConfirmedPostPublisher
 *          --> [Immich API], [Pixelfed API], [Posting database]
 *          --> [Key file], [Prepared pictures folder]
 *   +--> publishing.UnknownPostChecker
 *          --> [Pixelfed API], [Posting database], [Key file], [Prepared pictures folder]
 */
export { PostingServerFactory } from './posting-server-factory'
export type { PostingSide } from './posting-side'
