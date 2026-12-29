interface TtsBlock {
  index: number
  section: number
  type: string
}

export type TtsBlocks = ReadonlyMap<string, TtsBlock>

export function indexTtsBlocks(content: string | null | undefined): TtsBlocks {
  const blocks = new Map<string, TtsBlock>()
  if (!content) return blocks

  let children
  try {
    children = JSON.parse(content)?.root?.children
  } catch {
    return blocks
  }
  if (!Array.isArray(children)) return blocks

  let section = 0
  for (const [index, node] of children.entries()) {
    if (node?.type === 'horizontalrule') section++
    const id = node?.$?.blockId
    // Mirror the narration service's fallback for older blocks without IDs.
    const blockId = (typeof id === 'string' && id.trim()) || `idx:${index}`
    blocks.set(blockId, { index, section, type: node?.type })
  }
  return blocks
}

function boundaryMs(type: string | undefined) {
  switch (type) {
    case 'heading': {
      return 1200
    }
    case 'quote':
    case 'rich-quote':
    case 'list': {
      return 450
    }
    default: {
      return 250
    }
  }
}

/** Extra silence at 1×. A long block can span multiple audio files, even mid-word. */
export function ttsPauseAfterMs(
  blocks: TtsBlocks,
  current: { blockId: string },
  next: { blockId: string } | undefined,
): number {
  if (!next || current.blockId === next.blockId) return 0

  const from = blocks.get(current.blockId)
  const to = blocks.get(next.blockId)
  const sectionBreak = from && to && from.section !== to.section

  // A skipped illustration, code block or blank line also breaks the flow.
  const skipped = from && to && to.index > from.index + 1
  return Math.max(
    boundaryMs(from?.type),
    boundaryMs(to?.type),
    sectionBreak ? 1000 : 0,
    skipped ? 500 : 0,
  )
}
