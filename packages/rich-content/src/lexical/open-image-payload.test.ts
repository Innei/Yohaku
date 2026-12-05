import { describe, expect, it } from 'vitest'

import { openImagePayloadOf } from './open-image-payload'

describe('openImagePayloadOf', () => {
  it('sends every image with its caption and size alongside the plain sources', () => {
    const payload = openImagePayloadOf({
      current: { src: '/b.jpg' },
      images: [
        { src: '/a.jpg', alt: '!first', width: 1600, height: 1067 },
        { src: '/b.jpg', alt: 'desk', caption: 'second', thumbhash: 'x' },
      ],
      index: 1,
    })
    expect(payload).toEqual({
      images: ['/a.jpg', '/b.jpg'],
      items: [
        { src: '/a.jpg', alt: '!first', caption: undefined, width: 1600, height: 1067 },
        { src: '/b.jpg', alt: 'desk', caption: 'second', width: undefined, height: undefined },
      ],
      index: 1,
      source: undefined,
      src: '/b.jpg',
    })
  })
})
