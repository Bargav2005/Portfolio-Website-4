import { useMemo } from 'react'
import { motion, useReducedMotion, useTransform, type MotionValue } from 'motion/react'
import {
  CHAR_DURATION,
  CHAR_STAGGER,
  ILLUMINATE_DIM_OPACITY,
  tokenizeText,
} from './scrollIlluminate'

function IlluminatedChar({
  char,
  start,
  end,
  progress,
}: {
  char: string
  start: number
  end: number
  progress: MotionValue<number>
}) {
  const opacity = useTransform(progress, [start, end], [ILLUMINATE_DIM_OPACITY, 1])

  return (
    <motion.span
      aria-hidden="true"
      style={{ opacity }}
      className="inline-block will-change-[opacity]"
    >
      {char}
    </motion.span>
  )
}

interface ScrollIlluminateTextProps {
  text: string
  progress: MotionValue<number>
  startIndex: number
  totalTimeline: number
  className?: string
}

export function ScrollIlluminateText({
  text,
  progress,
  startIndex,
  totalTimeline,
  className = '',
}: ScrollIlluminateTextProps) {
  const shouldReduceMotion = useReducedMotion()

  const words = useMemo(
    () => tokenizeText(text, startIndex).words,
    [text, startIndex],
  )

  if (shouldReduceMotion) {
    return <span className={className}>{text}</span>
  }

  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, wordIdx) => (
          <span key={`${startIndex}-w-${wordIdx}`}>
            <span className="inline-block whitespace-nowrap">
              {word.chars.map(({ char, index }) => {
                const start = (index * CHAR_STAGGER) / totalTimeline
                const end = Math.min(
                  1,
                  (index * CHAR_STAGGER + CHAR_DURATION) / totalTimeline,
                )
                return (
                  <IlluminatedChar
                    key={`${startIndex}-c-${index}`}
                    char={char}
                    start={start}
                    end={Math.max(start + 0.001, end)}
                    progress={progress}
                  />
                )
              })}
            </span>
            {wordIdx < words.length - 1 ? ' ' : ''}
          </span>
        ))}
      </span>
    </span>
  )
}
