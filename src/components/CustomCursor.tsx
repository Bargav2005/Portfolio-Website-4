import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CursorContext, type CursorState } from './cursorContext'

function lerp(start: number, end: number, factor: number) {
  return start + (end - start) * factor
}

export function CursorProvider({ children }: { children: ReactNode }) {
  const [cursorState, setCursorState] = useState<CursorState>({})
  const [isVisible, setIsVisible] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  const cursorRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const targetPos = useRef({ x: -100, y: -100 })
  const currentPos = useRef({ x: -100, y: -100 })
  const hasMoved = useRef(false)

  useEffect(() => {
    if (shouldReduceMotion) return
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    if (!media.matches) return

    const handleMouseMove = (event: MouseEvent) => {
      targetPos.current = { x: event.clientX, y: event.clientY }
      if (!hasMoved.current) {
        currentPos.current = { x: event.clientX, y: event.clientY }
        hasMoved.current = true
        setIsVisible(true)
      }
    }

    const handleMouseLeave = () => {
      setIsVisible(false)
    }

    const handleMouseEnter = () => {
      if (hasMoved.current) setIsVisible(true)
    }

    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    document.addEventListener('mouseleave', handleMouseLeave)
    document.addEventListener('mouseenter', handleMouseEnter)

    let rafId = 0
    const tick = () => {
      const el = cursorRef.current
      const pill = pillRef.current
      if (el && pill && hasMoved.current) {
        const halfW = pill.offsetWidth / 2
        const halfH = pill.offsetHeight / 2
        const nextX = lerp(currentPos.current.x, targetPos.current.x, 0.26)
        const nextY = lerp(currentPos.current.y, targetPos.current.y, 0.26)
        currentPos.current = { x: nextX, y: nextY }
        el.style.transform = `translate3d(${nextX - halfW}px, ${nextY - halfH}px, 0)`
      }
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseleave', handleMouseLeave)
      document.removeEventListener('mouseenter', handleMouseEnter)
    }
  }, [shouldReduceMotion])

  const setCursor = useCallback((next: CursorState) => {
    setCursorState(next)
  }, [])

  const resetCursor = useCallback(() => {
    setCursorState({})
  }, [])

  const value = useMemo(
    () => ({ setCursor, resetCursor }),
    [setCursor, resetCursor],
  )

  const hasText = Boolean(cursorState.text)
  const isHoverDot = Boolean(cursorState.hover && !hasText)
  const pillBg = cursorState.bg ?? '#ffffff'
  const pillFg = cursorState.fg ?? '#11110f'

  return (
    <CursorContext.Provider value={value}>
      {!shouldReduceMotion && (
        <div
          ref={cursorRef}
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[9999] hidden [@media(hover:hover)_and_(pointer:fine)]:block"
          style={{
            opacity: isVisible ? 1 : 0,
            mixBlendMode: hasText || cursorState.bg ? 'normal' : 'difference',
            transition: 'opacity 0.2s ease',
          }}
        >
          <motion.div
            ref={pillRef}
            animate={{
              width: hasText ? 156 : 18,
              height: hasText ? 48 : 18,
              scale: isHoverDot ? 0.72 : 1,
              backgroundColor: pillBg,
              color: pillFg,
            }}
            transition={{
              type: 'spring',
              stiffness: 520,
              damping: 34,
              mass: 0.7,
            }}
            className="flex items-center justify-center overflow-hidden rounded-full whitespace-nowrap shadow-[0_6px_24px_rgba(17,17,15,0.18)]"
          >
            <AnimatePresence mode="wait">
              {hasText && (
                <motion.span
                  key={cursorState.text}
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.9 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="px-4 text-xs font-medium tracking-[-0.01em]"
                >
                  {cursorState.text}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.div>
        </div>
      )}
      {children}
    </CursorContext.Provider>
  )
}
