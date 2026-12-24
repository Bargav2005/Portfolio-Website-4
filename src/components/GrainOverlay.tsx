import { useEffect, useRef } from 'react'

export function GrainOverlay() {
  const layerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = layerRef.current
    if (!el) return

    const size = 160
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const imageData = ctx.createImageData(size, size)
    const data = imageData.data
    const alpha = 13

    for (let i = 0; i < data.length; i += 4) {
      const value = (Math.random() * 255) | 0
      data[i] = value
      data[i + 1] = value
      data[i + 2] = value
      data[i + 3] = alpha
    }

    ctx.putImageData(imageData, 0, 0)
    el.style.backgroundImage = `url(${canvas.toDataURL('image/png')})`
  }, [])

  return (
    <div
      ref={layerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 bg-repeat"
      style={{ backgroundSize: '160px 160px' }}
    />
  )
}
