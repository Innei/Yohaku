import { describe, expect, it } from 'vitest'

import { indexTtsBlocks, ttsPauseAfterMs } from './tts'

function pauses(types: string[], ids: string[]) {
  const children = types.map((type, index) => ({
    type,
    $: { blockId: String(index) },
  }))
  const blocks = indexTtsBlocks(JSON.stringify({ root: { children } }))
  const segments = ids.map((blockId) => ({ blockId }))
  return segments.map((segment, i) =>
    ttsPauseAfterMs(blocks, segment, segments[i + 1]),
  )
}

describe('narration boundaries', () => {
  it('separates a heading on both sides without breaking up its chunks or delaying completion', () => {
    const [paragraph, before, within, after, end] = pauses(
      ['paragraph', 'paragraph', 'heading', 'paragraph'],
      ['0', '1', '2', '2', '3'],
    )
    expect(paragraph).toBeGreaterThan(0)
    expect(before).toBeGreaterThan(paragraph)
    expect(after).toBeGreaterThan(paragraph)
    expect(before).toBeGreaterThan(1000)
    expect(after).toBeGreaterThan(1000)
    expect(within).toBe(0)
    expect(end).toBe(0)
  })

  it('never shortens a heading pause when a divider precedes the heading', () => {
    const [plain, , withDivider] = pauses(
      ['paragraph', 'heading', 'paragraph', 'horizontalrule', 'heading'],
      ['0', '1', '2', '4'],
    )
    expect(withDivider).toBeGreaterThanOrEqual(plain)
  })

  it.each(['quote', 'rich-quote', 'list'])(
    'marks entering and leaving a %s',
    (type) => {
      const [before, after, paragraph] = pauses(
        ['paragraph', type, 'paragraph', 'paragraph'],
        ['0', '1', '2', '3'],
      )
      expect(before).toBeGreaterThan(paragraph)
      expect(after).toBeGreaterThan(paragraph)
    },
  )

  it('accounts for unspoken blocks and gives an explicit section break more space', () => {
    const [normal, skipped, section] = pauses(
      [
        'paragraph',
        'paragraph',
        'image',
        'paragraph',
        'horizontalrule',
        'paragraph',
      ],
      ['0', '1', '3', '5'],
    )
    expect(skipped).toBeGreaterThan(normal)
    expect(section).toBeGreaterThan(skipped)
  })

  it('resolves legacy positional IDs and falls back to paragraph spacing for stale content', () => {
    const blocks = indexTtsBlocks('{"root":{"children":[{"type":"heading"}]}}')
    const a = { blockId: 'idx:0' }
    const b = { blockId: 'outdated' }
    const fallback = ttsPauseAfterMs(indexTtsBlocks('bad json'), a, b)
    expect(fallback).toBeGreaterThan(0)
    expect(ttsPauseAfterMs(blocks, a, b)).toBeGreaterThan(fallback)
  })
})
