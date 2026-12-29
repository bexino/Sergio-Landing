/**
 * font-guard —— 开发期守卫：文案里出现了字体子集之外的字符就在终端报警。
 *
 * 落地页用的是裁剪过的字体子集（见 scripts/build-fonts.py），改了文案却忘了
 * 重新生成子集，新出现的汉字就会悄悄回退到系统字体——页面看不出报错，只是字形
 * 突然不统一。这里在开发服务器启动和 src 文件变更时比对一次，把问题提前喊出来。
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

const CHARSET_FILE = 'src/generated/font-charset.json'
/** 与 build-fonts.py 的 SCAN_GLOBS 保持一致 */
const SCAN_EXT = /\.(tsx?|css)$/

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (SCAN_EXT.test(entry)) out.push(full)
  }
  return out
}

function collectChars(root: string): Set<string> {
  const chars = new Set<string>()
  const files = [...walk(join(root, 'src')), join(root, 'index.html')]
  for (const file of files) {
    for (const ch of readFileSync(file, 'utf8')) {
      if (ch.codePointAt(0)! > 0x7f && !/\s/.test(ch)) chars.add(ch)
    }
  }
  return chars
}

export function fontGuard(): Plugin {
  let root = process.cwd()
  let charset = new Set<string>()

  const check = (warn: (msg: string) => void) => {
    const missing = [...collectChars(root)].filter((ch) => !charset.has(ch))
    if (missing.length === 0) return
    warn(
      `[font-guard] 字体子集缺少 ${missing.length} 个字符：${missing.join('')}\n` +
        '  这些字会回退到系统字体，请重新生成子集：npm run fonts',
    )
  }

  return {
    name: 'font-guard',
    apply: 'serve',
    configResolved(config) {
      root = config.root
      try {
        const raw = readFileSync(join(root, CHARSET_FILE), 'utf8')
        charset = new Set(JSON.parse(raw) as string[])
      } catch {
        warnOnce()
        charset = new Set()
      }
    },
    configureServer(server) {
      check((msg) => server.config.logger.warn(msg))
      server.watcher.on('change', (file) => {
        if (/[\\/]src[\\/]/.test(file) || file.endsWith('index.html')) {
          check((msg) => server.config.logger.warn(msg))
        }
      })
    },
  }
}

function warnOnce() {
  console.warn(
    `[font-guard] 找不到 ${CHARSET_FILE}，跳过字符校验。先跑一次：npm run fonts`,
  )
}
