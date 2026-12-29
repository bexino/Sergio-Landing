import { motion } from 'motion/react'
import { Aurora } from '../fx/Aurora'
import { VariableProximity } from '../fx/VariableProximity'
import { Page } from '../ui/Page'
import { useLang } from '../../i18n/lang'

const isCjk = (s: string) => /[\u3400-\u9fff]/.test(s)

export function Hero() {
  const { t } = useLang()
  const [first, second] = t.hero.title

  const line = (text: string, delay: number, accent: boolean) => (
    <motion.span
      className="block"
      initial={{ opacity: 0, y: '0.4em', filter: 'blur(22px)' }}
      animate={{ opacity: 1, y: '0em', filter: 'blur(0px)' }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <VariableProximity
        label={text}
        fromWeight={150}
        toWeight={700}
        radius={isCjk(text) ? 340 : 280}
        intro={1500}
        introDelay={delay * 1000 + 350}
        className={accent ? 'block whitespace-nowrap text-[var(--brand)]' : 'block whitespace-nowrap'}
        style={{
          fontSize: isCjk(text)
            ? 'clamp(4rem, 17vw, 15rem)'
            : 'clamp(1.9rem, 9.4vw, 8.3rem)',
          lineHeight: 0.88,
          letterSpacing: isCjk(text) ? '-0.02em' : '-0.045em',
        }}
      />
    </motion.span>
  )

  return (
    <Page
      id="hero"
      bg={<Aurora />}
      overlay={
        /* 滚动提示：一根呼吸的竖线，不带文字 */
        <motion.div
          aria-hidden
          className="pointer-events-none absolute bottom-8 left-1/2 z-10 h-16 w-[1px] -translate-x-1/2 overflow-hidden bg-white/10"
        >
          <motion.span
            className="block h-1/2 w-full bg-[var(--brand)]"
            animate={{ y: ['-100%', '200%'] }}
            transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      }
    >
      <div className="flex w-full flex-col items-center gap-8">
        <h1 className="flex flex-col items-center" aria-label={`${first} ${second}`}>
          {line(first, 0.05, false)}
          {line(second, 0.22, true)}
        </h1>
        <motion.p
          className="body-copy"
          initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          {t.hero.body}
        </motion.p>
      </div>
    </Page>
  )
}
