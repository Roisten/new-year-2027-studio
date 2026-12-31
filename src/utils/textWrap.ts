export function measureVisualUnits(text: string): number {
  let total = 0
  for (const ch of text) {
    const code = ch.codePointAt(0) ?? 0
    if (
      ch === '。' ||
      ch === '，' ||
      ch === '、' ||
      ch === '；' ||
      ch === '：' ||
      ch === '！' ||
      ch === '？'
    ) {
      total += 0.65
    } else if (
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0x3400 && code <= 0x4dbf) ||
      (code >= 0x3000 && code <= 0x303f) ||
      (code >= 0xff00 && code <= 0xffef) ||
      (code >= 0x2000 && code <= 0x206f && ch !== ' ')
    ) {
      total += 1.0
    } else if (code >= 65 && code <= 90) {
      total += 0.62
    } else if ((code >= 97 && code <= 122) || (code >= 48 && code <= 57)) {
      total += 0.54
    } else if (ch === ' ' || ch === '.' || ch === ',' || ch === ':' || ch === ';' || ch === '\'' || ch === '|' || ch === '·' || ch === '!') {
      total += 0.35
    } else {
      total += 0.6
    }
  }
  return total
}

const BREAK_CHARS = new Set([' ', '，', '。', '、', '；', '：', '！', '？', '—', '·', ',', '.', '/', '-'])
const NO_START_CHARS = new Set(['，', '。', '、', '；', '：', '！', '？', '”', '’', '）', '」', '》', '…', ',', '.', '!', '?'])

export function wrapSvgText(rawText: string, maxUnitsPerLine: number, maxLines: number): string[] {
  const text = rawText.trim().replace(/\s+/g, ' ')
  if (!text) return ['']
  if (maxLines <= 1) {
    if (measureVisualUnits(text) <= maxUnitsPerLine) return [text]
    return [truncateWithEllipsis(text, maxUnitsPerLine)]
  }

  const lines: string[] = []
  let remaining = text

  while (remaining.length > 0 && lines.length < maxLines) {
    if (lines.length === maxLines - 1) {
      if (measureVisualUnits(remaining) <= maxUnitsPerLine) {
        lines.push(remaining)
      } else {
        lines.push(truncateWithEllipsis(remaining, maxUnitsPerLine))
      }
      remaining = ''
      break
    }

    if (measureVisualUnits(remaining) <= maxUnitsPerLine) {
      lines.push(remaining)
      remaining = ''
      break
    }

    let units = 0
    let splitIdx = 0
    let lastBreakIdx = -1
    const chars = Array.from(remaining)

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i]!
      const nextUnits = units + measureVisualUnits(ch)
      if (nextUnits > maxUnitsPerLine) break
      units = nextUnits
      splitIdx = i + 1
      if (BREAK_CHARS.has(ch) && i >= 2) {
        lastBreakIdx = i + 1
      }
    }

    if (splitIdx === 0) splitIdx = 1

    let chosen = lastBreakIdx >= Math.ceil(splitIdx * 0.45) ? lastBreakIdx : splitIdx
    // Avoid leaving a solitary punctuation mark or single closing character on the next line
    const nextChar = chars[chosen]
    if (nextChar && NO_START_CHARS.has(nextChar) && chosen > 1) {
      chosen = lastBreakIdx >= 3 ? lastBreakIdx : Math.max(1, chosen - 1)
    }
    if (chars.length - chosen <= 2 && lastBreakIdx >= 3 && lastBreakIdx < chosen) {
      chosen = lastBreakIdx
    }

    const line = chars.slice(0, chosen).join('').trim()
    lines.push(line)
    remaining = chars.slice(chosen).join('').trim()
  }

  return lines.length > 0 ? lines : ['']
}

function truncateWithEllipsis(text: string, maxUnits: number): string {
  const budget = Math.max(1, maxUnits - 0.9)
  const chars = Array.from(text)
  let units = 0
  let end = 0
  for (let i = 0; i < chars.length; i++) {
    const u = measureVisualUnits(chars[i]!)
    if (units + u > budget) break
    units += u
    end = i + 1
  }
  return chars.slice(0, end).join('').trimEnd() + '…'
}

export function formatAtNickname(raw: string): string {
  const clean = raw.trim().replace(/^@+/, '')
  return `@${clean || 'Khyron'}`
}

export interface BarcodeData {
  bars: Array<{ x: number; w: number }>
  totalWidth: number
  codeLabel: string
}

export function generateBarcodeBars(seed: string): BarcodeData {
  const normalized = (seed.trim() || '@Khyron').toUpperCase()
  // FNV-1a 32-bit hash
  let hash = 0x811c9dc5
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  let state = (hash >>> 0) || 0x20272027

  const nextBit = (): number => {
    // xorshift32
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    return state >>> 0
  }

  const widths = [1.05, 1.9, 2.75]
  const bars: Array<{ x: number; w: number }> = []
  let x = 0

  // Start guard bars
  bars.push({ x, w: 1.8 })
  x += 3.1
  bars.push({ x, w: 1.0 })
  x += 2.3

  for (let i = 0; i < 34; i++) {
    const r = nextBit()
    const w = widths[r % 3]!
    const gap = i % 5 === 4 ? 2.4 : (r & 1 ? 1.5 : 1.15)
    bars.push({ x: Number(x.toFixed(2)), w })
    x += w + gap
  }

  // End guard bars
  bars.push({ x: Number(x.toFixed(2)), w: 1.0 })
  x += 2.3
  bars.push({ x: Number(x.toFixed(2)), w: 1.8 })
  x += 1.8

  const hex = (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 6)
  return {
    bars,
    totalWidth: Number(x.toFixed(2)),
    codeLabel: `NY27-${hex}`,
  }
}
