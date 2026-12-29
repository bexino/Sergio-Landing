/** Cursor —— 自定义光标：外圈带弹簧延迟，悬停可交互元素时放大。 */
import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

export function Cursor() {
  const [enabled, setEnabled] = useState(false)
  const [hot, setHot] = useState(false)
  const [down, setDown] = useState(false)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const ringX = useSpring(x, { stiffness: 320, damping: 26, mass: 0.35 })
  const ringY = useSpring(y, { stiffness: 320, damping: 26, mass: 0.35 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const update = () => setEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!enabled) return
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const target = e.target as HTMLElement | null
      setHot(Boolean(target?.closest('a, button, input, [data-hot]')))
    }
    const onDown = () => setDown(true)
    const onUp = () => setDown(false)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[80]">
      <motion.div
        style={{ x, y }}
        className="absolute -left-[3px] -top-[3px] h-[6px] w-[6px] rounded-full bg-[var(--brand)]"
      />
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          width: hot ? 64 : 34,
          height: hot ? 64 : 34,
          opacity: down ? 0.9 : hot ? 0.75 : 0.4,
        }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--brand)] mix-blend-difference"
      />
    </div>
  )
}
