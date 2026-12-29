/**
 * DotGrid —— 半调网点场（品牌海报里的那组圆点）。
 * 鼠标靠近时圆点放大并染成品牌橙，参考 react-bits（MIT）DotGrid 的交互思路。
 */
import { useEffect, useRef } from 'react'

type Props = {
  dotSize?: number
  gap?: number
  baseColor?: string
  activeColor?: string
  proximity?: number
  className?: string
}

function hexToRgb(hex: string) {
  const clean = hex.replace('#', '')
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255] as const
}

export function DotGrid({
  dotSize = 2.2,
  gap = 26,
  baseColor = '#2b2b2b',
  activeColor = '#ff5200',
  proximity = 170,
  className,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const base = hexToRgb(baseColor)
    const active = hexToRgb(activeColor)
    const pointer = { x: -9999, y: -9999 }
    let width = 0
    let height = 0
    let dpr = 1
    let visible = true

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? true
      },
      { threshold: 0.01 },
    )
    io.observe(canvas)

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = e.clientX - rect.left
      pointer.y = e.clientY - rect.top
    }
    const onLeave = () => {
      pointer.x = -9999
      pointer.y = -9999
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)

    let raf = 0
    let t = 0

    const draw = () => {
      raf = requestAnimationFrame(draw)
      if (!visible || document.hidden) return
      t += 0.016

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const cols = Math.ceil(width / gap) + 1
      const rows = Math.ceil(height / gap) + 1
      const offsetX = (width - (cols - 1) * gap) / 2
      const offsetY = (height - (rows - 1) * gap) / 2

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = offsetX + c * gap
          const y = offsetY + r * gap
          const dx = x - pointer.x
          const dy = y - pointer.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          const influence = Math.max(0, 1 - dist / proximity)
          const eased = influence * influence * (3 - 2 * influence)
          // 缓慢的呼吸波，让静止画面也有生命
          const wave = 0.5 + 0.5 * Math.sin(t * 0.9 + (c + r) * 0.32)
          const radius = dotSize * (1 + eased * 2.1 + wave * 0.25)

          const cr = Math.round(base[0] + (active[0] - base[0]) * eased)
          const cg = Math.round(base[1] + (active[1] - base[1]) * eased)
          const cb = Math.round(base[2] + (active[2] - base[2]) * eased)
          ctx.fillStyle = `rgb(${cr},${cg},${cb})`
          // 越亮越透明：鼠标压到正文上时，文字仍然可读
          ctx.globalAlpha = 0.55 + eased * 0.2
          ctx.beginPath()
          ctx.arc(x, y, radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [dotSize, gap, baseColor, activeColor, proximity])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      style={{ display: 'block', width: '100%', height: '100%' }}
      aria-hidden
    />
  )
}
