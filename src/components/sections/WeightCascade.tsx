/**
 * 字重阶梯：同一行字按六个命名实例的字重排成六行，
 * 鼠标靠近时该处字形向 700 连续变粗——字重轴本身就是内容。
 */
import { motion } from 'motion/react'
import { VariableProximity } from '../fx/VariableProximity'
import { Page } from '../ui/Page'
import { WGHT_STEPS } from '../../i18n/content'

const LABEL = '切科黑体 Sergio Sans SC'

export function WeightCascade() {
  return (
    <Page
      id="weight"
      bg={
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
            backgroundSize: '72px 72px',
            maskImage: 'radial-gradient(ellipse at center, black 20%, transparent 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, black 20%, transparent 80%)',
          }}
        />
      }
    >
      <div className="flex w-full flex-col text-left">
        {WGHT_STEPS.map((wght, i) => (
          <motion.div
            key={wght}
            initial={{ opacity: 0, x: '-8%', filter: 'blur(16px)' }}
            whileInView={{ opacity: 1, x: '0%', filter: 'blur(0px)' }}
            viewport={{ amount: 0.2 }}
            transition={{ duration: 0.95, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            style={{ paddingLeft: `${i * 2.4}%` }}
          >
            <VariableProximity
              label={LABEL}
              fromWeight={wght}
              toWeight={700}
              radius={260}
              className="block"
              style={{
                fontSize: 'clamp(1.35rem, 6.2vw, 6.4rem)',
                lineHeight: 1.04,
                letterSpacing: '-0.03em',
              }}
            />
          </motion.div>
        ))}
      </div>
    </Page>
  )
}
