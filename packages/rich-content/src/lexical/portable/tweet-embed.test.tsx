import { createEditor } from 'lexical'
import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { type HostCapabilities, HostProvider } from '../../host'
import { tweetApiUrl, tweetIdFromUrl } from './tweet-embed'
import { YohakuEmbedNode } from './yohaku-embed-node'

const baseHost: HostCapabilities = {
  apiBase: '',
  fetchJSON: async () => ({}) as never,
  labels: {
    codeCopied: '',
    codeCopy: '',
    codeExpand: '',
    nestedDocCollapse: '',
    nestedDocExpand: '',
    nestedDocLabel: '',
  },
  nestedDocPresentation: 'inline',
  openImage: () => {},
  openLink: () => {},
  scrollToAnchor: () => {},
  theme: 'light',
  webOrigin: 'https://example.com',
}

function SlotTweet({ id }: { id: string }) {
  return <div data-slot-tweet={id} />
}

const decorate = (url: string) => {
  const editor = createEditor({
    nodes: [YohakuEmbedNode],
    onError: (e) => {
      throw e
    },
  })
  let element: ReactElement | null = null
  editor.update(
    () => {
      element = new YohakuEmbedNode(url, 'tweet').decorate(editor, {
        namespace: 't',
        theme: {},
      })
    },
    { discrete: true },
  )
  return element!
}

describe('tweet embeds', () => {
  it('renders tweets through the host Tweet slot', () => {
    const html = renderToStaticMarkup(
      <HostProvider
        host={{
          ...baseHost,
          slots: { Tweet: SlotTweet },
        }}
      >
        {decorate('https://x.com/__oQuery/status/2135390497984442629')}
      </HostProvider>,
    )
    expect(html).toContain('data-slot-tweet="2135390497984442629"')
  })

  it('reads the status id, ignoring trailing photo paths and queries', () => {
    expect(tweetIdFromUrl('https://x.com/a/status/123?s=20')).toBe('123')
    expect(tweetIdFromUrl('https://twitter.com/a/status/123/photo/1')).toBe(
      '123',
    )
    expect(tweetIdFromUrl('https://x.com/a')).toBeNull()
    expect(tweetIdFromUrl('not a url')).toBeNull()
  })

  it('points the default renderer at the site tweet API', () => {
    expect(tweetApiUrl('https://example.com/', '1')).toBe(
      'https://example.com/api/tweet/1',
    )
    expect(tweetApiUrl('', '1')).toBe('/api/tweet/1')
  })
})
