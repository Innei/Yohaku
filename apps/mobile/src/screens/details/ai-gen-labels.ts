import type { ArticleAiGenValue } from '@/api/article-meta'
import type { Messages, Translator } from '@/i18n'

// Readers only see the two ends: handmade (-1) and fully AI-generated (2).
// Partial involvement and free-text values stay in the admin, not on screen.
const DISCLOSED: Record<number, keyof Messages['notice']> = {
  [-1]: 'aiHandmade',
  2: 'aiFully',
}

export function aiGenLabels(
  values: ArticleAiGenValue[],
  t: Translator<'notice'>,
): string[] {
  return values.flatMap((value) => {
    const key = typeof value === 'number' ? DISCLOSED[value] : undefined
    return key ? [t(key)] : []
  })
}
