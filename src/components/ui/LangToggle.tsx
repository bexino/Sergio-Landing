/** LangToggle —— 中英切换。唯一的「边缘文字」，因为双语切换本身是需求。 */
import { motion } from 'motion/react'
import { useLang } from '../../i18n/lang'

export function LangToggle() {
  const { lang, setLang, t } = useLang()

  const item = (value: 'zh' | 'en', label: string) => {
    const active = lang === value
    return (
      <button
        type="button"
        onClick={() => setLang(value)}
        aria-pressed={active}
        aria-label={t.ui.langSwitch}
        className={`relative z-10 px-2 py-1 text-xs font-medium tracking-wider transition-colors duration-300 ${
          active ? 'text-[#0c0c0c]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
        }`}
        style={{ fontVariationSettings: `'wght' ${active ? 630 : 400}` }}
      >
        {active && (
          <motion.span
            layoutId="lang-pill"
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="absolute inset-0 -z-10 rounded-full bg-[var(--brand)]"
          />
        )}
        {label}
      </button>
    )
  }

  return (
    <div
      data-hot
      className="fixed right-5 top-5 z-[85] flex items-center gap-0.5 rounded-full border border-white/12 bg-black/45 p-1 backdrop-blur-md"
    >
      {item('zh', '中')}
      {item('en', 'EN')}
    </div>
  )
}
