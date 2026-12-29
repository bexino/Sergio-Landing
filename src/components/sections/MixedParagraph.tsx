/**
 * 中英混排构成：竖排中文 + 横排西文。
 * 两种书写方向并置，是中文字体样张里最有辨识度的一种排法；
 * 鼠标靠近时字重连续变粗，能看出横竖两种方向的笔画粗细如何对齐。
 */
import { motion } from 'motion/react'
import { VariableProximity } from '../fx/VariableProximity'
import { Page } from '../ui/Page'

const VERTICAL_A = '天地玄黄，宇宙洪荒。日月盈昃，辰宿列张。'
const VERTICAL_B = '寒来暑往，秋收冬藏。闰余成岁，律吕调阳。'
const VERTICAL_C = '云腾致雨，露结为霜。金生丽水，玉出昆冈。'
const LATIN =
  'The quick brown fox jumps over the lazy dog. Sphinx of black quartz, judge my vow. Pack my box with five dozen liquor jugs. 0123456789'

export function MixedParagraph() {
  return (
    <Page id="mixed">
      <div className="flex w-full max-w-5xl flex-col items-center justify-center gap-10 md:flex-row md:items-center md:gap-16">
        {/* 竖排中文：显式给高度，让每段正好排成一列 */}
        <motion.div
          initial={{ opacity: 0, y: 40, filter: 'blur(14px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ amount: 0.3 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="vertical-specimen flex-none"
        >
          <p style={{ '--w': 200 } as React.CSSProperties}>{VERTICAL_A}</p>
          <p style={{ '--w': 520 } as React.CSSProperties}>{VERTICAL_B}</p>
          <p style={{ '--w': 330 } as React.CSSProperties}>{VERTICAL_C}</p>
        </motion.div>

        {/* 横排西文 */}
        <motion.p
          initial={{ opacity: 0, y: 40, filter: 'blur(14px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ amount: 0.3 }}
          transition={{ duration: 1, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-[24em] text-[clamp(1.15rem,2vw,2rem)]"
          style={{ lineHeight: 1.55, letterSpacing: '-0.015em' }}
        >
          <VariableProximity label={LATIN} fromWeight={250} toWeight={700} radius={220} />
        </motion.p>
      </div>
    </Page>
  )
}
