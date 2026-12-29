/** Footer —— 固定在屏幕底部居中的备案信息栏。 */
export function Footer() {
  return (
    <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-[85] flex justify-center px-4 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <a
        href="https://beian.miit.gov.cn/"
        target="_blank"
        rel="noopener noreferrer"
        className="pointer-events-auto rounded-full px-2 py-0.5 text-[11px] leading-none tracking-wide text-[var(--muted)] no-underline transition-colors duration-200 hover:text-[var(--ink)] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
        style={{ fontVariationSettings: "'wght' 380" }}
      >
        赣ICP备2026029830号-1
      </a>
    </footer>
  )
}
