export const YOHAKU_REF_SCHEME = 'yohaku-ref:'

// Inline arrow-up-left icon. Native markdown has no icon slot, so the ref
// anchor carries a real glyph image instead of a text arrow.
export const YOHAKU_REF_ICON =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAABmJLR0QA/wD/AP+gvaeTAAACGUlEQVR4nO2ZzWoUQRCAvxol60E8iScfQdCDDyEERFEfQW8qCrtxd4TtiGti9h3Ec8JGENSNT+AlN885exFyCRjRKS9eXEeF3q6ZHqzv2ENX1Xz0D90NjuM4juM4juM4/yES23Fz88nF4nt1G+FcyoIAUI4E3vXLsJ089gJRArYm4RLwAeilLedXFBmtleMNyxxFZL87GP88gKAPrXPECRDOJq6jHuWbdYrYEdAMIk+tU5w0jH2AsB/TUSsOVWT2qBzvpS5qEUsB5xUerI3Ca8McS2M5BVZE2Xn+LFw1zLE01mtA9hJSCjgAjmvaV0TZnk7WVxPmSkY6AcI+BdeALzVfe4ru5jgSkk6BwTDMKbhOvYQsp0PyNaBrEkwWwS5JMNsFuiLBdBvsggTzs0DuEho5DOUsobHTYK4SGj0O5yih8fuA3CS0ciGSk4TWboRykdDqlVgOEuIEKEe/NVUcxoQaDMNckJu0dJSOFCBvF5vkBLuxRfTL8RtBblAvoafozEpClIDB4/GOIiPgM8onVe4OhmG+TCFtSYh+GrNiayNcoeIVcKrm81cVbqW8aM1OADQrIUsB0JyEbAVAMxKyFgD2ErIXADCdrK8qOqP+RfpY4HK/DB9jYuf9OPqTf2+R3I+N3QkB8HcJCqdj43ZGAPxRgiryMjZmJ9aARaaTcKFS7knBGYQXg2F433ZNjuM4juM4juM4Tpf4AYUg/b8H9kx8AAAAAElFTkSuQmCC'

export type InsightsBlock =
  | { markdown: string; type: 'markdown' }
  | { content: string; type: 'mermaid' }

export function parseYohakuRefUrl(
  url: string,
): { quote: string; section: string } | null {
  if (!url.startsWith(YOHAKU_REF_SCHEME)) return null
  const query = url.slice(YOHAKU_REF_SCHEME.length).replace(/^\?/, '')
  const params = new URLSearchParams(query)
  return {
    quote: params.get('quote') ?? '',
    section: params.get('section') ?? '',
  }
}

function stripInsightsMeta(markdown: string): string {
  // /* [\s\S] is the portable any-char; better-regex and match-any fight */
  return markdown.replaceAll(/<!--\s*insights-meta:[\s\S]*?-->/g, '')
}

function attr(attrs: string, name: string): string {
  const match = new RegExp(
    `${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`,
    'i',
  ).exec(attrs)
  return match?.[1] ?? match?.[2] ?? ''
}

function yohakuRefLink(quote: string, section: string, label: string): string {
  const params = [
    quote ? `quote=${encodeURIComponent(quote)}` : '',
    section ? `section=${encodeURIComponent(section)}` : '',
  ].filter(Boolean)
  const alt = label.replaceAll('[', '').replaceAll(']', '')
  return `[![${alt}](${YOHAKU_REF_ICON})](${YOHAKU_REF_SCHEME}?${params.join('&')})`
}

function rewriteInsightsRefs(markdown: string, refLabel: string): string {
  // [\s\S] is the portable any-char; better-regex and match-any fight.
  return markdown.replaceAll(
    /<ref\b([^>]*)(?:\/>|>[\s\S]*?<\/ref>)/gi,
    (_full, attrs: string) =>
      yohakuRefLink(attr(attrs, 'quote'), attr(attrs, 'section'), refLabel),
  )
}

export function insightsBlocks(
  markdown: string,
  refLabel = '',
): InsightsBlock[] {
  const prepared = rewriteInsightsRefs(
    stripInsightsMeta(markdown),
    refLabel,
  ).trim()
  if (!prepared) return []

  const blocks: InsightsBlock[] = []
  const fence = /^```[ \t]*mermaid[ \t]*\n([\s\S]*?)^```[ \t]*$/gm
  let last = 0
  let match: RegExpExecArray | null
  while ((match = fence.exec(prepared)) !== null) {
    const before = prepared.slice(last, match.index).trim()
    if (before) blocks.push({ type: 'markdown', markdown: before })
    blocks.push({ type: 'mermaid', content: match[1].replace(/\n$/, '') })
    last = match.index + match[0].length
  }
  const after = prepared.slice(last).trim()
  if (after) blocks.push({ type: 'markdown', markdown: after })
  return blocks
}
