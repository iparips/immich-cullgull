/*
 * GroupDrafter
 *   +--> DraftPlanReader, DraftRunner
 *   +--> suggestions.SuggestionRepository, settings.SuggestionSettings --> [Posting database]
 * DraftPlanReader
 *   +--> groups.PostRepository, deliveries.DeliveryRepository --> [Posting database]
 *   +--> suggestions.SuggestionRepository, accounts.AccountRepository --> [Posting database]
 * DraftRunner
 *   +--> DraftPlanReader, AltTextWriter, CaptionWriter
 *   +--> suggestions.SuggestionRepository, suggestions.TextRepository --> [Posting database]
 * AltTextWriter
 *   +--> DraftAnswer
 *   +--> immich.DescriptionReader --> [Immich API]
 *   +--> photos.PreparedPhotoReader --> [Immich API], [Prepared pictures folder]
 *   +--> shared/mistral.MistralRequestSender --> [Mistral API]
 * CaptionWriter
 *   +--> DraftAnswer --> HashtagLine
 *   +--> TrendingTagFinder
 *   +--> immich.DescriptionReader --> [Immich API]
 *   +--> shared/mistral.MistralRequestSender --> [Mistral API]
 * TrendingTagFinder
 *   +--> accounts.AccountRepository --> [Posting database], [Key file]
 *   +--> pixelfed.TrendingTagReader --> [Pixelfed API]
 */
export { AltTextWriter } from './alt-text-writer'
export { CaptionWriter } from './caption-writer'
export { DraftPlanReader } from './draft-plan-reader'
export { DraftRunner } from './draft-runner'
export { GroupDrafter } from './group-drafter'
export { TrendingTagFinder } from './trending-tag-finder'
