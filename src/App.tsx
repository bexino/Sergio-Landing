import { ClickSpark } from './components/fx/ClickSpark'
import { Cursor } from './components/ui/Cursor'
import { DotNav } from './components/ui/DotNav'
import { Footer } from './components/ui/Footer'
import { LangToggle } from './components/ui/LangToggle'
import { ScrollProgress } from './components/ui/ScrollProgress'
import { Hero } from './components/sections/Hero'
import { WeightCascade } from './components/sections/WeightCascade'
import { SizeScale } from './components/sections/SizeScale'
import { MixedParagraph } from './components/sections/MixedParagraph'
import { ItalicMarquee } from './components/sections/ItalicMarquee'
import { PunctuationGrid } from './components/sections/PunctuationGrid'
import { Specs } from './components/sections/Specs'
import { useSnapScroll } from './lib/useSnapScroll'

export default function App() {
  useSnapScroll()

  return (
    <ClickSpark>
      <ScrollProgress />
      <LangToggle />
      <DotNav />
      <Cursor />
      <Footer />
      <div aria-hidden className="grain" />

      <main>
        <Hero />
        <Specs />
        <WeightCascade />
        <SizeScale />
        <MixedParagraph />
        <ItalicMarquee />
        <PunctuationGrid />
      </main>
    </ClickSpark>
  )
}
