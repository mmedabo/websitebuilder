// Prototype modes for the home page: ?stories=all puts the three scroll stories in the page;
// ?stories=rack replaces the chassis tabs with the Five chassis story.
export type StoriesMode = 'all' | 'rack' | null
export function storiesMode(): StoriesMode {
  const v = new URLSearchParams(location.search).get('stories')
  return v === 'all' || v === 'rack' ? v : null
}
