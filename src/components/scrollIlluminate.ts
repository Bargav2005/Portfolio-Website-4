export const ILLUMINATE_DIM_OPACITY = 39 / 255
export const CHAR_DURATION = 0.5
export const CHAR_STAGGER = 0.1

export interface WordToken {
  chars: Array<{ char: string; index: number }>
}

export function tokenizeText(
  text: string,
  startIndex: number,
): { words: WordToken[]; nextIndex: number } {
  const rawWords = text.split(' ')
  const words: WordToken[] = []
  let cursor = startIndex

  for (const word of rawWords) {
    const chars: Array<{ char: string; index: number }> = []
    for (const ch of Array.from(word)) {
      chars.push({ char: ch, index: cursor++ })
    }
    words.push({ chars })
  }

  return { words, nextIndex: cursor }
}

export function getTimelineLength(totalChars: number): number {
  return Math.max(0.5, (Math.max(1, totalChars) - 1) * CHAR_STAGGER + CHAR_DURATION)
}
