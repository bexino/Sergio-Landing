/**
 * 标点与数字构成：全角标点、破折号、省略号、数字与大写 I / 小写 l 排成一张网格海报。
 * 每个格子字重不同，鼠标悬停时该格字形加粗到 700 并染成品牌橙。
 */
import { motion } from 'motion/react'
import { DotGrid } from '../fx/DotGrid'
import { SpotlightCard } from '../fx/SpotlightCard'
import { TiltedCard } from '../fx/TiltedCard'
import { Page } from '../ui/Page'

const CELLS = [
  { ch: '，', wght: 700, hot: true },
  { ch: '。', wght: 520 },
  { ch: '、', wght: 330 },
  { ch: '：', wght: 250 },
  { ch: '；', wght: 630 },
  { ch: '！', wght: 700, hot: true },
  { ch: 'I', wght: 330 },
  { ch: '…', wght: 250 },
  { ch: '—', wght: 520 },
  { ch: 'l', wght: 330 },
  { ch: '0', wght: 150 },
  { ch: '9', wght: 700 },
]

export function PunctuationGrid() {
  return (
    <Page id="punct" bg={<DotGrid />}>
      <div className="grid w-full max-w-[860px] grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-4">
        {CELLS.map((cell, i) => (
          <motion.div
            key={`${cell.ch}-${i}`}
            initial={{ opacity: 0, scale: 0.82, filter: 'blur(12px)' }}
            whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            viewport={{ amount: 0.25 }}
            transition={{ duration: 0.75, delay: (i % 4) * 0.07 + Math.floor(i / 4) * 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltedCard maxTilt={10} className="w-full rounded-2xl">
              <SpotlightCard
                className={`aspect-square rounded-2xl border transition-colors duration-500 ${
                  cell.hot
                    ? 'border-transparent bg-[var(--brand)]'
                    : 'border-white/10 bg-white/[0.02] hover:border-[var(--brand)]/50'
                }`}
              >
                <span
                  className={`cell-glyph flex h-full w-full items-center justify-center select-none ${
                    cell.hot ? 'text-[#0c0c0c]' : 'text-[var(--ink)] group-hover:text-[var(--brand)]'
                  }`}
                  style={
                    {
                      '--w': cell.wght,
                      fontSize: 'clamp(2.4rem, 6.4vw, 5.4rem)',
                      lineHeight: 1,
                    } as React.CSSProperties
                  }
                >
                  {cell.ch}
                </span>
              </SpotlightCard>
            </TiltedCard>
          </motion.div>
        ))}
      </div>
    </Page>
  )
}
