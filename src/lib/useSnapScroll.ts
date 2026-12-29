/**
 * 整屏翻页控制（自研，不依赖 Lenis）。
 *
 * 为什么不用 lenis/snap：它是「滚到哪吸到哪」，真实鼠标滚轮一次只发 100px，
 * 会被判定为离上一个吸附点更近，直接拉回原位，页面永远翻不动；
 * Lenis 自身也会在每个滚轮事件里停掉正在进行的滚动动画。
 * 这里改成确定性方案：一次滚轮手势（或一次方向键）= 走一屏，动画期间忽略后续输入。
 */
import { useEffect } from 'react'

type Controller = {
  goToValue: (value: number) => void
}

let controller: Controller | null = null

/** 跳到第 index 屏（给右侧圆点导航用） */
export function scrollToPage(index: number) {
  const sections = document.querySelectorAll<HTMLElement>('section.page')
  const target = sections[index]
  if (!target) return
  if (controller) {
    controller.goToValue(target.offsetTop)
  } else {
    target.scrollIntoView({ behavior: 'smooth' })
  }
}

const DURATION_MS = 1100
/** 两次翻页之间的最小间隔（毫秒）：动画进行中忽略连续输入，避免连滚几屏 */
const LOCK_MS = 650
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4)

export function useSnapScroll() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // 触屏设备走原生滚动 + CSS 吸附，滚轮劫持在触摸下反而别扭
    const coarse = window.matchMedia('(pointer: coarse)').matches
    if (reduced || coarse) return

    // 接管后关掉 CSS 原生吸附与平滑滚动，避免和逐帧动画打架
    document.documentElement.classList.add('snap-active')

    /** 吸附点：每屏顶部；内容比视口高的一屏，额外加一个底部点 */
    const computePositions = () => {
      const vh = window.innerHeight
      const sections = Array.from(document.querySelectorAll<HTMLElement>('section.page'))
      const out: number[] = []
      for (const section of sections) {
        const top = section.offsetTop
        const end = top + section.offsetHeight - vh
        out.push(top)
        if (end > top + 1) out.push(end)
      }
      return out.sort((a, b) => a - b)
    }

    let positions = computePositions()
    const onResize = () => {
      positions = computePositions()
    }
    window.addEventListener('resize', onResize)

    let index = 0
    let lastStep = 0
    let raf = 0

    const syncIndex = () => {
      positions = computePositions()
      const y = window.scrollY
      let i = 0
      positions.forEach((pos, k) => {
        if (pos <= y + 4) i = k
      })
      index = i
    }

    const animateTo = (value: number) => {
      cancelAnimationFrame(raf)
      const start = window.scrollY
      const delta = value - start
      if (Math.abs(delta) < 1) return
      const t0 = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - t0) / DURATION_MS)
        window.scrollTo({
          top: start + delta * easeOutQuart(p),
          behavior: 'instant' as ScrollBehavior,
        })
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }

    const goToIndex = (next: number) => {
      const clamped = Math.min(positions.length - 1, Math.max(0, next))
      const value = positions[clamped]
      if (value === undefined) return
      index = clamped
      lastStep = performance.now()
      animateTo(value)
    }

    const step = (dir: 1 | -1) => {
      // 动画进行中忽略连续输入，避免连滚几屏
      if (performance.now() - lastStep < LOCK_MS) return
      syncIndex()
      goToIndex(index + dir)
    }

    const goToValue = (value: number) => {
      positions = computePositions()
      let best = 0
      positions.forEach((pos, k) => {
        if (Math.abs(pos - value) < Math.abs(positions[best]! - value)) best = k
      })
      goToIndex(best)
    }
    controller = { goToValue }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (Math.abs(e.deltaY) < 1) return
      step(e.deltaY > 0 ? 1 : -1)
    }

    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      // 焦点在滑杆上时，方向键归滑杆
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
        case ' ':
        case 'Spacebar':
          e.preventDefault()
          step(1)
          break
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault()
          step(-1)
          break
        case 'Home':
          e.preventDefault()
          positions = computePositions()
          goToIndex(0)
          break
        case 'End':
          e.preventDefault()
          positions = computePositions()
          goToIndex(positions.length - 1)
          break
        default:
          break
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
      controller = null
      document.documentElement.classList.remove('snap-active')
    }
  }, [])
}
