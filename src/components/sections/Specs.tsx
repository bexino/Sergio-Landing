/**
 * Specs —— 全站唯一的信息页（第二屏）。
 * 特性拆成六格规格表：图标 + 标签 + 大号数值 + 小号注释，
 * 用发丝线网格分栏，避免把参数堆成一整段文字。
 */
import { motion } from 'motion/react'
import {
  mdiFormatFont,
  mdiFormatItalic,
  mdiGithub,
  mdiPackageVariant,
  mdiScaleBalance,
  mdiTrayArrowDown,
  mdiTuneVariant,
  mdiUnicode,
} from '@mdi/js'
import { Contour } from '../fx/Contour'
import { Magnet } from '../fx/Magnet'
import { SplitText } from '../fx/SplitText'
import { Icon } from '../ui/Icon'
import { Page } from '../ui/Page'
import { useLang } from '../../i18n/lang'
import { RELEASES_URL, REPO_URL } from '../../i18n/content'

/** 与文案里的六项一一对应 */
const ICONS = [
  mdiFormatFont,
  mdiTuneVariant,
  mdiFormatItalic,
  mdiUnicode,
  mdiScaleBalance,
  mdiPackageVariant,
]

export function Specs() {
  const { t } = useLang()

  return (
    <Page id="specs" bg={<Contour />}>
      <SplitText text={t.specs.title} as="h2" className="title-lg" />

      <dl className="grid w-full max-w-5xl grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/12 bg-white/12 text-left lg:grid-cols-3">
        {t.specs.items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 26, filter: 'blur(12px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ amount: 0.3 }}
            transition={{ duration: 0.85, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            className="group flex flex-col gap-3 bg-[#0c0c0c]/70 p-5 backdrop-blur-md transition-colors duration-500 hover:bg-[#171717]/80 sm:p-7"
          >
            <dt className="flex items-center gap-2">
              <Icon
                path={ICONS[i] ?? mdiFormatFont}
                className="h-4 w-4 shrink-0 text-[var(--brand)] transition-transform duration-500 group-hover:scale-125"
              />
              <span className="text-[11px] tracking-[0.2em] text-[var(--muted)]">
                {item.label}
              </span>
            </dt>
            <dd className="flex flex-col gap-2">
              <span
                className="text-[clamp(1.25rem,2.2vw,2rem)] leading-tight tracking-[-0.02em]"
                style={{ fontVariationSettings: "'wght' 630" }}
              >
                {item.value}
              </span>
              <span className="text-xs leading-relaxed text-[var(--muted)]">{item.note}</span>
            </dd>
          </motion.div>
        ))}
      </dl>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Magnet strength={0.25}>
          <a
            href={RELEASES_URL}
            target="_blank"
            rel="noreferrer"
            data-hot
            className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-full bg-[var(--brand)] px-8 py-4 text-sm text-[#0c0c0c] transition-transform duration-300 active:scale-95"
            style={{ fontVariationSettings: "'wght' 630" }}
          >
            <Icon
              path={mdiTrayArrowDown}
              className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5"
            />
            <span className="relative z-10">{t.ui.releases}</span>
            <span
              aria-hidden
              className="absolute inset-0 -translate-x-full bg-white/25 transition-transform duration-500 group-hover:translate-x-0"
            />
          </a>
        </Magnet>

        <Magnet strength={0.25}>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            data-hot
            className="inline-flex items-center gap-2.5 rounded-full border border-white/15 px-7 py-4 text-sm text-[var(--ink)] transition-colors duration-300 hover:border-[var(--brand)] hover:text-[var(--brand)]"
            style={{ fontVariationSettings: "'wght' 520" }}
          >
            <Icon path={mdiGithub} className="h-4 w-4" />
            {t.ui.repo}
          </a>
        </Magnet>
      </div>
    </Page>
  )
}
