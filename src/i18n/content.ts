export type Lang = 'zh' | 'en'

export type SpecItem = {
  label: string
  value: string
  note: string
}

type Copy = {
  hero: { title: [string, string]; body: string }
  /** 全站唯一的信息页：特性拆成规格表，不再塞成一整段 */
  specs: { title: string; items: SpecItem[] }
  ui: {
    langSwitch: string
    releases: string
    repo: string
  }
}

export const content: Record<Lang, Copy> = {
  zh: {
    hero: {
      title: ['SERGIO SANS SC', '切科黑体'],
      body: '免费、开源的中文可变字体。',
    },
    specs: {
      title: '高效务实，纵横中文。',
      items: [
        {
          label: '组成',
          value: '思源 + Geist',
          note: '思源黑体 VF + 西文 Geist Sans VF + Inter VF 补全',
        },
        {
          label: '字重',
          value: '150–700',
          note: '真可变字体，无极字重，度量级兼容 MiSans',
        },
        {
          label: '斜体',
          value: '真斜体 + 9.4°',
          note: '西文用 Geist 真斜体轮廓，中文按 9.4° 斜切',
        },
        {
          label: '码位',
          value: '46,290',
          note: '思源 44,250 + Geist 686 + Inter 1,354',
        },
        {
          label: '许可',
          value: 'SIL OFL 1.1',
          note: '真开源：免费商用，自由修改',
        },
        {
          label: '产物',
          value: 'ttf/woff2/mtz',
          note: 'VF字体，网页调用，小米主题包',
        },
      ],
    },
    ui: {
      langSwitch: '切换语言',
      releases: 'Releases',
      repo: 'GitHub',
    },
  },
  en: {
    hero: {
      title: ['SERGIO SANS SC', '切科黑体'],
      body: 'A free and open-source Chinese variable font.',
    },
    specs: {
      title: 'Three sources, one axis',
      items: [
        {
          label: 'Sources',
          value: 'Source Han + Geist',
          note: 'Source Han Sans VF + Geist Sans VF (Latin) + Inter VF (Fallback)',
        },
        {
          label: 'Weight',
          value: '150–700',
          note: 'True variable font, stepless font-weight adjustment, and metric-level compatibility with MiSans.',
        },
        {
          label: 'Italic',
          value: 'True italic + 9.4°',
          note: 'Geist true italic outlines for Latin, CJK sheared by 9.4°',
        },
        {
          label: 'Codepoints',
          value: '46,290',
          note: 'Source Han 44,250 · Geist 686 · Inter 1,354',
        },
        {
          label: 'License',
          value: 'SIL OFL 1.1',
          note: 'Truly open source: free for commercial use and free to modify.',
        },
        {
          label: 'Artifacts',
          value: 'ttf/woff2/mtz',
          note: 'Variable font (VF), web font loading, and Xiaomi theme package',
        },
      ],
    },
    ui: {
      langSwitch: 'Switch language',
      releases: 'Releases',
      repo: 'GitHub',
    },
  },
}

export const REPO_URL = 'https://github.com/bexino/Sergio-Sans-SC'
export const RELEASES_URL = 'https://github.com/bexino/Sergio-Sans-SC/releases'

/** 六个命名实例的 wght 值，用作字重阶梯 */
export const WGHT_STEPS = [200, 250, 330, 520, 630, 700] as const
