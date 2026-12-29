/**
 * 字号阶梯：同一行字按 1.4 的模数比从大到小排成一道瀑布，
 * 左对齐，是最经典的字号样张排法。
 */
import { motion } from 'motion/react'
import { Page } from '../ui/Page'

const LABEL = '切科黑体 Sergio'
/** 模数比 1.4 的字号序列（单位：--u） */
const STEPS = [10, 7.1, 5.05, 3.6, 2.55, 1.8, 1.28, 0.9]

export function SizeScale() {
  return (
    <Page
      id="scale"
      bg={
        <div
          aria-hidden
          className="absolute left-1/2 top-1/2 h-[70vh] w-[70vh] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25"
          style={{
            background: 'radial-gradient(circle, rgba(255,82,0,0.45), transparent 65%)',
            filter: 'blur(60px)',
          }}
        />
      }
    >
      <div className="scale-unit flex w-full flex-col items-start text-left">
        {STEPS.map((step, i) => (
          <motion.p
            key={step}
            initial={{ opacity: 0, x: '-6%', filter: 'blur(12px)' }}
            whileInView={{ opacity: 1, x: '0%', filter: 'blur(0px)' }}
            viewport={{ amount: 0.2 }}
            transition={{ duration: 0.9, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            style={{
              fontSize: `calc(var(--u) * ${step})`,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
              // 字号越小越重：小字用细体在暗底上会糊
              fontVariationSettings: `'wght' ${Math.round(330 + (10 - step) * 28)}`,
            }}
          >
            {LABEL}
          </motion.p>
        ))}
      </div>
    </Page>
  )
}
