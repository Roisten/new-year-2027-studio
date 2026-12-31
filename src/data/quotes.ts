export const NEW_YEAR_QUOTES: string[] = [
  '愿新岁平安顺遂，仍有热爱可赴山海。',
  '凡是过往皆为序章，2027 轻装前行。',
  '慢一点没关系，重要的是一直在路上。',
  '把遗憾留给旧年，把从容带给明天。',
  '愿这一年，睡得安稳，醒来有光。',
  '保持好奇，保持温柔，也保持锋芒。',
  '山高水长，怕什么来日方长。',
  '日子不必宏大，安静明亮就好。',
  '祝我们都有重新出发的勇气与松弛感。',
  '岁末清零，新篇已启，祝你我都好。',
]

export function pickNextQuote(current: string): string {
  const candidates = NEW_YEAR_QUOTES.filter((quote) => quote !== current.trim())
  if (candidates.length === 0) return NEW_YEAR_QUOTES[0]!
  const index = Math.floor(Math.random() * candidates.length)
  return candidates[index]!
}
