import { describe, expect, it } from 'vitest'

import { aiGenLabels } from './ai-gen-labels'

const t = ((key: string) => `<${key}>`) as Parameters<typeof aiGenLabels>[1]

describe('aiGenLabels', () => {
  it('discloses handmade and fully AI-generated writing', () => {
    expect(aiGenLabels([-1], t)).toEqual(['<aiHandmade>'])
    expect(aiGenLabels([2], t)).toEqual(['<aiFully>'])
  })

  it('hides partial AI involvement, including legacy presets', () => {
    expect(aiGenLabels([0, 1, 3, 4, 5, 6, 7, 8, 9], t)).toEqual([])
  })

  it('hides custom free-text disclosures', () => {
    expect(aiGenLabels(['Claude 校对', 4], t)).toEqual([])
    expect(aiGenLabels([2, 'Claude 校对'], t)).toEqual(['<aiFully>'])
  })
})
