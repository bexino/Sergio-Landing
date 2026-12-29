/** SpotlightCard —— 聚光卡片：光斑跟随鼠标。参考 react-bits（MIT）SpotlightCard。 */
import { useRef, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  color?: string
}

export function SpotlightCard({ children, className, color = '255, 82, 0' }: Props) {
  const ref = useRef<HTMLDivElement | null>(null)

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`)
    el.style.setProperty('--my', `${e.clientY - rect.top}px`)
    el.style.setProperty('--spot-opacity', '1')
  }

  const onLeave = () => {
    ref.current?.style.setProperty('--spot-opacity', '0')
  }

  return (
    <div
      ref={ref}
      className={`group relative overflow-hidden ${className ?? ''}`}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={
        {
          '--mx': '50%',
          '--my': '50%',
          '--spot-opacity': '0',
        } as React.CSSProperties
      }
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: 'var(--spot-opacity)',
          background: `radial-gradient(460px circle at var(--mx) var(--my), rgba(${color}, 0.22), transparent 68%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  )
}
