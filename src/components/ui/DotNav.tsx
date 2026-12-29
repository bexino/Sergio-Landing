/** DotNav —— 右侧圆点分页（只有圆点，没有文字）。 */
import { useEffect, useState } from 'react'
import { scrollToPage } from '../../lib/useSnapScroll'

const TOTAL = 7

export function DotNav() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section.page'))
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = sections.indexOf(entry.target as HTMLElement)
            if (index >= 0) setActive(index)
          }
        }
      },
      { threshold: 0.55 },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  return (
    <nav
      aria-label="分页"
      className="fixed right-5 top-1/2 z-[85] hidden -translate-y-1/2 flex-col gap-3 md:flex"
    >
      {Array.from({ length: TOTAL }, (_, i) => (
        <button
          key={i}
          type="button"
          data-hot
          onClick={() => scrollToPage(i)}
          aria-label={`${i + 1}`}
          aria-current={active === i}
          className="group relative flex h-4 w-4 items-center justify-center"
        >
          <span
            className={`block rounded-full transition-all duration-500 ${
              active === i
                ? 'h-4 w-1 bg-[var(--brand)]'
                : 'h-1 w-1 bg-white/25 group-hover:bg-white/60'
            }`}
          />
        </button>
      ))}
    </nav>
  )
}
