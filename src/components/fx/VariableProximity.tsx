/**
 * VariableProximity —— 字重随鼠标距离连续变化。
 * 这是可变字体落地页的主角：离光标越近的字越重。
 * 参考 react-bits（MIT）VariableProximity，这里改为直接驱动 font-variation-settings，
 * 并额外提供「入场字重下坠」动画：先以最重出现，再回落到最轻，暗示字重可变。
 */
import { useEffect, useRef, type CSSProperties } from 'react'

type Props = {
  label: string
  fromWeight?: number
  toWeight?: number
  radius?: number
  className?: string
  style?: CSSProperties
  /** 入场时从 toWeight 落到 fromWeight 的时长（毫秒），0 表示关闭 */
  intro?: number
  /** 入场延迟（毫秒） */
  introDelay?: number
}

function falloff(distance: number, radius: number) {
  const t = Math.min(1, Math.max(0, distance / radius))
  return Math.exp(-(t * t) * 4.5)
}

export function VariableProximity({
  label,
  fromWeight = 150,
  toWeight = 700,
  radius = 260,
  className,
  style,
  intro = 0,
  introDelay = 0,
}: Props) {
  const containerRef = useRef<HTMLSpanElement | null>(null)
  const charRefs = useRef<(HTMLSpanElement | null)[]>([])
  const rafRef = useRef(0)
  const pointer = useRef({ x: -9999, y: -9999, active: false })
  const introWeight = useRef<number | null>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const apply = () => {
      const { x, y, active } = pointer.current
      const override = introWeight.current
      charRefs.current.forEach((el, i) => {
        if (!el) return
        if (override !== null) {
          // 入场：整体一起下坠，带一点逐字错峰
          const offset = Math.min(1, i * 0.04) * 0.15
          const w = override + (toWeight - override) * offset
          el.style.fontVariationSettings = `'wght' ${w.toFixed(1)}`
          return
        }
        if (!active) {
          el.style.fontVariationSettings = `'wght' ${fromWeight}`
          return
        }
        const rect = el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        const dist = Math.hypot(cx - x, cy - y)
        const w = fromWeight + (toWeight - fromWeight) * falloff(dist, radius)
        el.style.fontVariationSettings = `'wght' ${w.toFixed(1)}`
      })
    }

    const onMove = (e: PointerEvent) => {
      pointer.current.x = e.clientX
      pointer.current.y = e.clientY
      pointer.current.active = true
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(apply)
    }

    const onLeave = () => {
      pointer.current.active = false
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(apply)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)

    let introRaf = 0
    let introTimer = 0
    if (intro > 0) {
      introWeight.current = toWeight
      apply()
      introTimer = window.setTimeout(() => {
        const start = performance.now()
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / intro)
          const eased = 1 - Math.pow(1 - p, 3)
          introWeight.current = toWeight + (fromWeight - toWeight) * eased
          apply()
          if (p < 1) {
            introRaf = requestAnimationFrame(tick)
          } else {
            introWeight.current = null
            apply()
          }
        }
        introRaf = requestAnimationFrame(tick)
      }, introDelay)
    } else {
      apply()
    }

    return () => {
      cancelAnimationFrame(rafRef.current)
      cancelAnimationFrame(introRaf)
      window.clearTimeout(introTimer)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
    // label 变化时重新测量
  }, [fromWeight, toWeight, radius, intro, introDelay, label])

  return (
    <span ref={containerRef} className={className} style={style} aria-label={label}>
      {Array.from(label).map((ch, i) => (
        <span
          key={`${ch}-${i}`}
          aria-hidden
          ref={(el) => {
            charRefs.current[i] = el
          }}
          style={{
            display: 'inline-block',
            fontVariationSettings: `'wght' ${intro > 0 ? toWeight : fromWeight}`,
          }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      ))}
    </span>
  )
}
