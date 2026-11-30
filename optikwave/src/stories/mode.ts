// Prototype modes for the home page: ?stories=all adds Strip the fibre and Build the node.
// Five chassis is now the standard UTP series section; ?stories=rack still works and shows it.
export type StoriesMode = 'all' | 'rack' | null
export function storiesMode(): StoriesMode {
  const v = new URLSearchParams(location.search).get('stories')
  return v === 'all' || v === 'rack' ? v : null
}
