/**
 * 斜体构成：三行无限滚动的字带，正体与斜体交错、字重各异、方向相反。
 * 鼠标悬停时整条字带暂停，可以逐字比对真斜体与正体的轮廓差异。
 */
import { motion } from 'motion/react'
import { LightRays } from '../fx/LightRays'
import { Page } from '../ui/Page'

const ROWS = [
  { text: '切科黑体 Sergio Sans SC', italic: false, wght: 150, reverse: false, duration: 42 },
  { text: '切科黑体 Sergio Sans SC', italic: true, wght: 700, reverse: true, duration: 32 },
  { text: '切科黑体 Sergio Sans SC', italic: false, wght: 400, reverse: false, duration: 52 },
]

export function ItalicMarquee() {
  return (
    <Page id="italic" bg={<LightRays />}>
      <div className="flex w-full flex-col gap-2">
        {ROWS.map((row, i) => (
          <motion.div
            key={row.wght}
            initial={{ opacity: 0, y: 30, filter: 'blur(14px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ amount: 0.3 }}
            transition={{ duration: 0.95, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="w-full overflow-hidden"
          >
            <div
              className="marquee-track flex w-max"
              style={{
                animationDuration: `${row.duration}s`,
                animationDirection: row.reverse ? 'reverse' : 'normal',
              }}
            >
              {[0, 1].map((copy) => (
                <span
                  key={copy}
                  className="pr-10 whitespace-nowrap"
                  style={{
                    fontSize: 'clamp(2.6rem, 9vw, 9.5rem)',
                    lineHeight: 1.08,
                    letterSpacing: '-0.035em',
                    fontStyle: row.italic ? 'italic' : 'normal',
                    fontVariationSettings: `'wght' ${row.wght}`,
                  }}
                >
                  {row.text}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </Page>
  )
}
