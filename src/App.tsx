import { useState } from 'react'
import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { Product } from './components/Product'
import { Story } from './components/Story'
import { Build, Demo, Footer, Gallery, Impact, Team, Timeline } from './components/Rest'
import { Lightbox, type LightboxItem } from './components/Lightbox'
import { Starfield } from './components/Starfield'

export default function App() {
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null)

  return (
    <>
      <Starfield />
      <Header />
      <main id="main">
        <Hero />
        <Product />
        <Story />
        <Impact />
        <Team />
        <Build />
        <Timeline onOpen={setLightbox} />
        <Gallery />
        <Demo />
      </main>
      <Footer />
      {lightbox ? (
        <Lightbox items={[lightbox]} index={0} onClose={() => setLightbox(null)} onIndex={() => undefined} />
      ) : null}
    </>
  )
}
