import {
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { useLocation, type Location } from 'react-router-dom'
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react'

interface RouteTransitionProps {
  children: (displayLocation: Location) => ReactNode
}

const SKEW_ANGLE = 10
const EASE_OUT: [number, number, number, number] = [0.14, 1, 0.34, 1]
const EASE_IN_OUT: [number, number, number, number] = [0.9, 0, 0.1, 1]
const TAN_SKEW = Math.tan((SKEW_ANGLE * Math.PI) / 180)

type TransitionPhase = 'idle' | 'covering' | 'revealing'

function getBackdropColor(pathname: string, hash: string): string {
  if (pathname === '/' && !hash) return '#f5f5f5'
  return '#0a0a0a'
}

export function RouteTransition({ children }: RouteTransitionProps) {
  const location = useLocation()
  const shouldReduceMotion = useReducedMotion()

  const [trackedPathname, setTrackedPathname] = useState(location.pathname)
  const [displayLocation, setDisplayLocation] = useState<Location>(location)
  const [phase, setPhase] = useState<TransitionPhase>('idle')
  const [transitionId, setTransitionId] = useState(0)
  const [layerTwoBg, setLayerTwoBg] = useState<string>(() =>
    getBackdropColor(location.pathname, location.hash),
  )
  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }))

  const revealProgress = useMotionValue(0)
  const layerTwoScale = useMotionValue(0)
  const layerTwoSkew = useMotionValue(-SKEW_ANGLE)

  // Detect pathname change during render (avoids synchronous setState inside useEffect)
  if (!shouldReduceMotion && location.pathname !== trackedPathname) {
    setTrackedPathname(location.pathname)
    setLayerTwoBg(getBackdropColor(location.pathname, location.hash))
    setPhase('covering')
    setTransitionId((id) => id + 1)
  }

  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      })
    }
    window.addEventListener('resize', handleResize, { passive: true })
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Build an evenodd SVG path: outer solid rect minus a 10deg-skewed parallelogram hole expanding from center
  const maskPath = useTransform(revealProgress, (p) => {
    const w = Math.max(1, viewport.width)
    const h = Math.max(1, viewport.height)
    const skewSpan = h * TAN_SKEW
    const maxHW = w / 2 + skewSpan + 8
    const maxHH = h / 2 + 8

    const hw = p * maxHW
    const hh = p * maxHH
    const slant = hh * TAN_SKEW

    const cx = w / 2
    const cy = h / 2
    const yTop = cy - hh
    const yBot = cy + hh

    const xTL = cx - hw + slant
    const xTR = cx + hw + slant
    const xBR = cx + hw - slant
    const xBL = cx - hw - slant

    return `M0 0 H${w} V${h} H0 Z M${xTL.toFixed(2)} ${yTop.toFixed(2)} L${xBL.toFixed(2)} ${yBot.toFixed(2)} L${xBR.toFixed(2)} ${yBot.toFixed(2)} L${xTR.toFixed(2)} ${yTop.toFixed(2)} Z`
  })

  useEffect(() => {
    if (shouldReduceMotion || transitionId === 0) return

    let cancelled = false
    const animations: Array<{ stop: () => void }> = []
    const timers: number[] = []

    revealProgress.set(0)
    layerTwoScale.set(0)
    layerTwoSkew.set(-SKEW_ANGLE)

    const scaleCtrl = animate(layerTwoScale, 1, {
      duration: 0.55,
      delay: 0.42,
      ease: EASE_IN_OUT,
    })
    const skewCtrl = animate(layerTwoSkew, 0, {
      duration: 0.55,
      delay: 0.42,
      ease: EASE_IN_OUT,
    })
    animations.push(scaleCtrl, skewCtrl)

    const swapTimer = window.setTimeout(() => {
      if (cancelled) return
      setDisplayLocation(location)
      setPhase('revealing')

      const revealCtrl = animate(revealProgress, 1, {
        duration: 0.72,
        delay: 0.04,
        ease: EASE_IN_OUT,
      })
      animations.push(revealCtrl)

      const finishTimer = window.setTimeout(() => {
        if (!cancelled) {
          setPhase('idle')
        }
      }, 800)
      timers.push(finishTimer)
    }, 980)
    timers.push(swapTimer)

    return () => {
      cancelled = true
      timers.forEach((id) => window.clearTimeout(id))
      animations.forEach((ctrl) => ctrl.stop())
    }
    // Intentionally keyed on transitionId so each route change runs one clean timeline
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transitionId, shouldReduceMotion])

  const effectiveLocation =
    shouldReduceMotion || location.pathname === displayLocation.pathname
      ? location
      : displayLocation

  const isTransitioning = !shouldReduceMotion && phase !== 'idle'

  return (
    <>
      {children(effectiveLocation)}

      {isTransitioning && (
        <div
          key={transitionId}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[190] overflow-hidden"
        >
          {/* Layer One: Light grey (#d3d3d3) skewed ribbon sliding in from left and expanding */}
          {phase === 'covering' && (
            <motion.div
              initial={{
                x: '-100vw',
                scaleX: 0.5,
                scaleY: 0.15,
                skewX: -SKEW_ANGLE,
              }}
              animate={{
                x: ['-100vw', '0vw', '0vw'],
                scaleX: [0.5, 0.12, 1],
                scaleY: [0.15, 0.15, 1],
                skewX: [-SKEW_ANGLE, -SKEW_ANGLE, 0],
              }}
              transition={{
                duration: 0.9,
                times: [0, 0.43, 1],
                ease: [EASE_OUT, EASE_IN_OUT],
              }}
              className="absolute inset-0 origin-center bg-[#d3d3d3] will-change-transform"
            />
          )}

          {/* Layer Two: Contrasting backdrop scaling in, then opening via skewed parallelogram cutout */}
          <motion.div
            style={{
              scale: layerTwoScale,
              skewX: layerTwoSkew,
            }}
            className="absolute inset-0 origin-center will-change-transform"
          >
            <svg
              width={viewport.width}
              height={viewport.height}
              viewBox={`0 0 ${viewport.width} ${viewport.height}`}
              preserveAspectRatio="none"
              className="block h-full w-full"
            >
              <motion.path
                d={maskPath}
                fill={layerTwoBg}
                fillRule="evenodd"
              />
            </svg>
          </motion.div>
        </div>
      )}
    </>
  )
}
