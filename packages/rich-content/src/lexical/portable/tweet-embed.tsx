'use client'

import type { EmbedRendererMap } from '@haklex/rich-ext-embed'
import { lazy, Suspense } from 'react'

import { useHost } from '../../host'

const LazyTweet = lazy(() =>
  import('react-tweet').then((m) => ({ default: m.IsolatedTweet })),
)

export const tweetIdFromUrl = (url: string): string | null => {
  try {
    return new URL(url).pathname.match(/\/status(?:es)?\/(\d+)/)?.[1] ?? null
  } catch {
    return null
  }
}

// haklex's built-in renderer fetches from react-tweet.vercel.app, which now
// rejects third-party origins; the site serves its own signed proxy instead.
export const tweetApiUrl = (webOrigin: string, id: string) =>
  `${webOrigin.replace(/\/$/, '')}/api/tweet/${id}`

const containerStyle = {
  display: 'flex',
  justifyContent: 'center',
  margin: '8px 0',
  width: '100%',
} as const

const loadingStyle = {
  alignItems: 'center',
  color: 'var(--rc-text-secondary)',
  display: 'flex',
  fontSize: 'var(--rc-font-size-md)',
  height: 200,
  justifyContent: 'center',
} as const

function PortableTweetEmbed({ url }: { type: string | null; url: string }) {
  const { slots, theme, webOrigin } = useHost()
  const id = tweetIdFromUrl(url)
  if (!id) {
    return (
      <a href={url} rel="noreferrer" target="_blank">
        {url}
      </a>
    )
  }
  const Slot = slots?.Tweet
  return (
    <div style={containerStyle}>
      {Slot ? (
        <Slot id={id} url={url} />
      ) : (
        <Suspense fallback={<div style={loadingStyle}>Loading tweet...</div>}>
          <LazyTweet
            apiUrl={tweetApiUrl(webOrigin, id)}
            id={id}
            style={{ width: '100%' }}
            theme={theme}
          />
        </Suspense>
      )}
    </div>
  )
}

export const yohakuEmbedRenderers: EmbedRendererMap = {
  tweet: PortableTweetEmbed,
}
