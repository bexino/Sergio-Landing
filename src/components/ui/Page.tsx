/** Page —— 一屏一页的容器：背景层 + 居中内容层，滚出视口时整体缩放虚化。 */
import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'

type PageProps = {
  id: string
  children: ReactNode
  bg?: ReactNode
  /** 直接挂在 section 上的浮层（相对整屏定位，不随内容缩放） */
  overlay?: ReactNode
  className?: string
}

export function Page({ id, children, bg, overlay, className }: PageProps) {
  const ref = useRef<HTMLElement | null>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9])
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2])
  const blur = useTransform(scrollYProgress, [0, 1], ['blur(0px)', 'blur(10px)'])

  return (
    <section ref={ref} id={id} className={`page ${className ?? ''}`}>
      {bg ? <div className="absolute inset-0 z-0">{bg}</div> : null}
      <motion.div className="page-inner" style={{ scale, opacity, filter: blur }}>
        {children}
      </motion.div>
      {overlay}
    </section>
  )
}
