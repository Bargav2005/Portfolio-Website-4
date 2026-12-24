import { useEffect, useRef, useState } from 'react'
import { stagger, useAnimate, useReducedMotion } from 'motion/react'

interface PageLoaderProps {
  brandName?: string
  words?: [string, string]
  onRevealStart?: () => void
  onComplete?: () => void
}

const LOADER_EASE: [number, number, number, number] = [0.65, 0.01, 0.05, 0.99]

export function PageLoader({
  brandName = 'Jayathra',
  words = ['Capturing', 'stories'],
  onRevealStart,
  onComplete,
}: PageLoaderProps) {
  const [scope, animate] = useAnimate()
  const [isDone, setIsDone] = useState(false)
  const shouldReduceMotion = useReducedMotion()
  const onRevealStartRef = useRef(onRevealStart)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onRevealStartRef.current = onRevealStart
  }, [onRevealStart])

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    let cancelled = false
    const controls: Array<{ stop: () => void }> = []
    const track = <T extends { stop: () => void }>(ctrl: T): T => {
      controls.push(ctrl)
      return ctrl
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const resetInitialState = () => {
      const root = scope.current as HTMLElement | null
      if (!root) return

      const bg = root.querySelector('[data-load-bg]') as HTMLElement | null
      const progress = root.querySelector('[data-load-progress]') as HTMLElement | null
      const container = root.querySelector('[data-load-container]') as HTMLElement | null
      const logo = root.querySelector('[data-load-logo]') as HTMLElement | null
      const chars = root.querySelectorAll<HTMLElement>('[data-char]')

      if (bg) bg.style.transform = 'translateY(0%)'
      if (progress) {
        progress.style.transformOrigin = 'left center'
        progress.style.transform = 'scaleX(0)'
      }
      if (container) container.style.opacity = '1'
      if (logo) logo.style.clipPath = 'inset(0% 100% 0% 0%)'
      chars.forEach((char) => {
        char.style.transform = 'translateY(125%)'
        char.style.opacity = '0'
      })
    }

    const runAnimation = async () => {
      resetInitialState()

      if (shouldReduceMotion) {
        await track(
          animate(
            '[data-load-logo]',
            { clipPath: 'inset(0% 0% 0% 0%)' },
            { duration: 0.35, ease: 'easeOut' },
          ),
        )
        if (cancelled) return
        onRevealStartRef.current?.()
        await track(
          animate(
            scope.current,
            { opacity: 0 },
            { duration: 0.35, ease: 'easeOut', delay: 0.25 },
          ),
        )
        if (!cancelled) {
          document.body.style.overflow = previousOverflow
          setIsDone(true)
          onCompleteRef.current?.()
        }
        return
      }

      const firstChars = scope.current?.querySelectorAll('[data-word="0"] [data-char]')
      const secondChars = scope.current?.querySelectorAll('[data-word="1"] [data-char]')

      const wordOnePromise = (async () => {
        if (!firstChars?.length) return
        await track(
          animate(
            firstChars,
            { y: '0%', opacity: 1 },
            {
              duration: 0.6,
              delay: stagger(0.02),
              ease: LOADER_EASE,
            },
          ),
        )
        if (cancelled) return
        await track(
          animate(
            firstChars,
            { y: '-125%', opacity: 0 },
            {
              duration: 0.4,
              delay: stagger(0.02, { startDelay: 0.4 }),
              ease: LOADER_EASE,
            },
          ),
        )
      })()

      const wordTwoPromise = (async () => {
        if (!secondChars?.length) return
        const wordOneInDuration = 0.6 + Math.max(0, (firstChars?.length ?? 1) - 1) * 0.02
        const wordTwoStart = wordOneInDuration + 0.4
        const wordTwoInEnd =
          wordTwoStart + 0.6 + Math.max(0, secondChars.length - 1) * 0.02

        await track(
          animate(
            secondChars,
            { y: '0%', opacity: 1 },
            {
              duration: 0.6,
              delay: stagger(0.02, { startDelay: wordTwoStart }),
              ease: LOADER_EASE,
            },
          ),
        )
        if (cancelled) return

        const exitDelay = Math.max(0, 2.5 - wordTwoInEnd)
        await track(
          animate(
            secondChars,
            { y: '-125%', opacity: 0 },
            {
              duration: 0.4,
              delay: stagger(0.02, { startDelay: exitDelay }),
              ease: LOADER_EASE,
            },
          ),
        )
      })()

      const progressFillPromise = track(
        animate(
          '[data-load-progress]',
          { scaleX: 1 },
          { duration: 3, ease: LOADER_EASE },
        ),
      )

      const logoRevealPromise = track(
        animate(
          '[data-load-logo]',
          { clipPath: 'inset(0% 0% 0% 0%)' },
          { duration: 3, ease: LOADER_EASE },
        ),
      )

      await Promise.all([
        progressFillPromise,
        logoRevealPromise,
        wordOnePromise,
        wordTwoPromise,
      ])

      if (cancelled) return

      onRevealStartRef.current?.()

      const progressEl = scope.current?.querySelector(
        '[data-load-progress]',
      ) as HTMLElement | null
      if (progressEl) {
        progressEl.style.transformOrigin = 'right center'
      }

      await Promise.all([
        track(
          animate(
            '[data-load-container]',
            { opacity: 0 },
            { duration: 0.5, ease: LOADER_EASE },
          ),
        ),
        track(
          animate(
            '[data-load-progress]',
            { scaleX: 0 },
            { duration: 0.5, ease: LOADER_EASE },
          ),
        ),
        track(
          animate(
            '[data-load-bg]',
            { y: '-101%' },
            { duration: 1, ease: LOADER_EASE },
          ),
        ),
      ])

      if (!cancelled) {
        document.body.style.overflow = previousOverflow
        setIsDone(true)
        onCompleteRef.current?.()
      }
    }

    runAnimation()

    return () => {
      cancelled = true
      controls.forEach((ctrl) => ctrl.stop())
      document.body.style.overflow = previousOverflow
    }
  }, [animate, scope, shouldReduceMotion])

  if (isDone) return null

  const wordmarkText = brandName.toUpperCase()

  return (
    <aside
      ref={scope}
      aria-label="Page loading"
      className="fixed inset-0 z-[200] h-dvh w-full select-none overflow-hidden"
    >
      {/* Sliding background curtain carrying the bottom progress bar */}
      <div
        data-load-bg=""
        className="absolute inset-0 h-full w-full bg-[#f8f8f6] will-change-transform"
      >
        <div
          data-load-progress=""
          style={{ transform: 'scaleX(0)', transformOrigin: 'left center' }}
          className="absolute inset-x-0 bottom-0 z-[1] h-[6px] sm:h-[7px] w-full bg-[#1a1a1a] will-change-transform"
        />
      </div>

      {/* Centered wordmark + bottom cycling words */}
      <div
        data-load-container=""
        className="relative z-[2] flex h-full w-full flex-col items-center justify-center px-6"
      >
        <div className="relative flex items-center justify-center">
          {/* Base muted wordmark (20% opacity) */}
          <span
            aria-hidden="true"
            className="whitespace-nowrap text-[clamp(1.6rem,2.35vw,2.6rem)] font-semibold tracking-[0.12em] leading-none text-[#1a1a1a] opacity-20"
          >
            {wordmarkText}
          </span>

          {/* Top revealed wordmark (wipes left-to-right via clip-path) */}
          <span
            data-load-logo=""
            style={{ clipPath: 'inset(0% 100% 0% 0%)' }}
            className="absolute inset-0 flex items-center justify-center whitespace-nowrap text-[clamp(1.6rem,2.35vw,2.6rem)] font-semibold tracking-[0.12em] leading-none text-[#1a1a1a] will-change-[clip-path]"
          >
            {wordmarkText}
          </span>
        </div>

        {/* Bottom cycling two-word caption */}
        <div className="absolute bottom-[3.25rem] sm:bottom-[3.5em] flex flex-col items-center justify-center text-[#1a1a1a]">
          {words.map((word, wordIdx) => (
            <span
              key={`${word}-${wordIdx}`}
              data-word={wordIdx}
              aria-label={word}
              className="absolute whitespace-nowrap text-[clamp(11px,0.85vw,14px)] font-normal uppercase tracking-[0.08em] leading-none"
            >
              <span className="inline-flex overflow-clip pb-[0.2em] -mb-[0.2em]">
                {Array.from(word).map((char, charIdx) => (
                  <span
                    key={`${wordIdx}-${charIdx}`}
                    data-char=""
                    style={{
                      transform: 'translateY(125%)',
                      opacity: 0,
                    }}
                    className="inline-block will-change-transform"
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </div>
      </div>
    </aside>
  )
}
