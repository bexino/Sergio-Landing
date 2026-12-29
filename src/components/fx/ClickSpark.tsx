/**
 * ClickSpark —— 全局点击火花：每次点击向外迸出射线。
 * 参考 react-bits（MIT）ClickSpark。
 */
import { useEffect, useRef, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  sparkColor?: string
  sparkCount?: number
  duration?: number
  size?: number
}

type Spark = { x: number; y: number; angle: number; start: number }

export function ClickSpark({
  children,
  sparkColor = '#ff5200',
  sparkCount = 12,
  duration = 460,
  size = 22,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const sparks: Spark[] = []
    let dpr = 1

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const onDown = (e: PointerEvent) => {
      const now = performance.now()
      for (let i = 0; i < sparkCount; i++) {
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          angle: (Math.PI * 2 * i) / sparkCount + (Math.random() - 0.5) * 0.25,
          start: now,
        })
      }
    }
    window.addEventListener('pointerdown', onDown)

    let raf = 0
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      if (sparks.length === 0) return

      ctx.lineCap = 'round'
      ctx.strokeStyle = sparkColor
      ctx.lineWidth = 2

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i]!
        const t = (now - s.start) / duration
        if (t >= 1) {
          sparks.splice(i, 1)
          continue
        }
        const eased = easeOut(t)
        const inner = eased * size
        const outer = inner + (1 - t) * size * 0.9
        ctx.globalAlpha = 1 - t
        ctx.beginPath()
        ctx.moveTo(s.x + Math.cos(s.angle) * inner, s.y + Math.sin(s.angle) * inner)
        ctx.lineTo(s.x + Math.cos(s.angle) * outer, s.y + Math.sin(s.angle) * outer)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [sparkColor, sparkCount, duration, size])

  return (
    <>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[70]"
        style={{ width: '100vw', height: '100vh' }}
      />
    </>
  )
}
