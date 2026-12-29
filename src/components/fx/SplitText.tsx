/**
 * SplitText —— 逐字入场（模糊 + 上浮 + 错峰）。
 * 参考 react-bits（MIT）SplitText / BlurText 的观感，用 motion 实现。
 */
import { useRef, type ElementType } from 'react'
import { motion, useInView } from 'motion/react'

type Props = {
  text: string
  className?: string
  as?: ElementType
  delay?: number
  stagger?: number
  once?: boolean
  by?: 'char' | 'word'
}

export function SplitText({
  text,
  className,
  as: Tag = 'div',
  delay = 0,
  stagger = 0.035,
  once = false,
  by = 'char',
}: Props) {
  const ref = useRef<HTMLElement | null>(null)
  const inView = useInView(ref, { amount: 0.35, once })
  const units = by === 'word' ? text.split(' ') : Array.from(text)

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {units.map((unit, i) => (
        <motion.span
          key={`${unit}-${i}`}
          aria-hidden
          className="inline-block will-change-transform"
          initial={{ opacity: 0, y: '0.55em', filter: 'blur(16px)' }}
          animate={
            inView
              ? { opacity: 1, y: '0em', filter: 'blur(0px)' }
              : { opacity: 0, y: '0.55em', filter: 'blur(16px)' }
          }
          transition={{
            duration: 0.8,
            delay: delay + i * stagger,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          {unit === ' ' ? '\u00A0' : unit}
        </motion.span>
      ))}
    </Tag>
  )
}
