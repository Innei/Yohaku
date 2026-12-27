import type { AfilmoryFilter } from './afilmory-augment'

export function isAbsoluteUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) || url.startsWith('//')
}

export function resolveAssetUrl(baseUrl: string, assetUrl: string): string {
  if (isAbsoluteUrl(assetUrl)) return assetUrl
  const base = baseUrl.replace(/\/$/, '')
  const path = assetUrl.startsWith('/') ? assetUrl : `/${assetUrl}`
  return `${base}${path}`
}

export function buildPhotoDetailHref(baseUrl: string, id: string): string {
  return `${baseUrl.replace(/\/$/, '')}/photos/${encodeURIComponent(id)}`
}

export function buildFilterHref(
  baseUrl: string,
  filter: AfilmoryFilter,
): string {
  const sp = new URLSearchParams()
  if (filter.tags?.length) sp.set('tags', filter.tags.join(','))
  if (filter.cameras?.length) sp.set('cameras', filter.cameras.join(','))
  if (filter.lenses?.length) sp.set('lenses', filter.lenses.join(','))
  if (filter.dateFrom) sp.set('from', filter.dateFrom)
  if (filter.dateTo) sp.set('to', filter.dateTo)
  if (filter.tagMode && filter.tagMode !== 'union') {
    sp.set('tag_mode', filter.tagMode)
  }
  const qs = sp.toString()
  const base = baseUrl.replace(/\/$/, '')
  return qs ? `${base}/?${qs}` : `${base}/`
}

export function ArrowUpRightGlyph({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 24 24">
      <path
        d="M15.586 7H10c-.639-.042-1.142-.603-.966-1.259c.122-.453.515-.711.966-.741h8c.198.013.325.033.5.134c.322.186.476.506.5.866v8c-.03.451-.288.844-.741.966c-.656.176-1.217-.327-1.259-.966V8.414l-9.95 9.95c-.41.359-1.01.404-1.414 0c-.405-.404-.359-1.005 0-1.414Z"
        fill="currentColor"
      />
    </svg>
  )
}

export function AfilmoryGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <rect height="12" rx="1.5" width="14" x="3" y="6" />
      <circle cx="10" cy="12" r="2.5" />
      <rect height="6" width="3" x="18" y="9" />
    </svg>
  )
}
