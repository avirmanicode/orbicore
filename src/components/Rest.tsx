import { useEffect, useMemo, useRef, useState } from 'react'
import {
  buildParts,
  galleryCad,
  galleryPhotos,
  sdgs,
  site,
  team,
  timeline,
  type ComponentCategory,
} from '../content/site'
import { Lightbox, type LightboxItem } from './Lightbox'

export function Impact() {
  return (
    <section className="section impact" id="impact" aria-labelledby="impact-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="impact-title">Our Impact</h2>
        </div>
        <div className="sdg-grid">
          {sdgs.map((goal) => (
            <article key={goal.number} className="sdg-card">
              <a href={goal.href} target="_blank" rel="noreferrer">
                <img src={goal.icon} alt={`${goal.title}. Opens the official goal page.`} />
              </a>
              <h3>{goal.title}</h3>
              <p>{goal.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Team() {
  return (
    <section className="section" id="team" aria-labelledby="team-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="team-title">Meet the Team</h2>
        </div>
        <div className="team-grid">
          {team.map((person) => (
            <article key={person.name} className="team-card">
              <div className="portrait">
                {person.photo ? (
                  <img src={person.photo} alt={person.alt} style={{ objectPosition: person.objectPosition }} />
                ) : (
                  <div className="empty-frame">
                    <span>Portrait pending</span>
                  </div>
                )}
              </div>
              <h3>{person.name}</h3>
              {person.role ? <p className="role">{person.role}</p> : null}
              <p>{person.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Build() {
  const [filter, setFilter] = useState<'all' | ComponentCategory>('all')
  const [expanded, setExpanded] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  const lastCard = useRef<HTMLButtonElement | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const visible = useMemo(() => {
    const filtered = buildParts.filter((part) => filter === 'all' || part.category === filter)
    if (expanded || filter !== 'all') return filtered
    return filtered.filter((part) => part.core)
  }, [expanded, filter])

  const selected = buildParts.find((part) => part.id === openId) ?? null

  useEffect(() => {
    if (!openId) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenId(null)
        lastCard.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openId])

  const close = () => {
    setOpenId(null)
    lastCard.current?.focus()
  }

  return (
    <section className="section" id="build" aria-labelledby="build-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="build-title">The Build</h2>
        </div>
        <div className="filter-row" role="group" aria-label="Component categories">
          {[
            ['all', 'All'],
            ['electronics', 'Electronics'],
            ['thermal', 'Thermal'],
            ['structural', 'Structural'],
          ].map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id as 'all' | ComponentCategory)}>
              {label}
            </button>
          ))}
        </div>
        <div className="part-grid">
          {visible.map((part) => (
            <button
              key={part.id}
              type="button"
              className="part-card"
              onClick={(event) => {
                lastCard.current = event.currentTarget
                setOpenId(part.id)
                queueMicrotask(() => closeRef.current?.focus())
              }}
            >
              <span className="part-image">
                {part.image ? <img src={part.image} alt="" /> : <span>Image pending</span>}
              </span>
              <strong>{part.name}</strong>
              <span>{part.caption}</span>
              <span className="plus" aria-hidden="true">
                +
              </span>
            </button>
          ))}
        </div>
        {filter === 'all' ? (
          <button type="button" className="btn" onClick={() => setExpanded((value) => !value)}>
            {expanded ? 'Show core components' : 'Explore all components'}
          </button>
        ) : null}
      </div>

      {selected ? (
        <div className="lightbox" role="dialog" aria-modal="true" aria-labelledby="part-title" onClick={close}>
          <div className="part-dialog" onClick={(event) => event.stopPropagation()}>
            <div className="lightbox-bar">
              <h3 id="part-title">{selected.name}</h3>
              <button ref={closeRef} type="button" className="icon-btn" onClick={close}>
                Close
              </button>
            </div>
            <div className="part-image large">
              {selected.image ? <img src={selected.image} alt={selected.name} /> : <span>Image pending</span>}
            </div>
            <p>{selected.caption}</p>
            <p>{selected.detail}</p>
          </div>
        </div>
      ) : null}
    </section>
  )
}

export function Timeline({ onOpen }: { onOpen: (item: LightboxItem) => void }) {
  return (
    <section className="section" id="timeline" aria-labelledby="timeline-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="timeline-title">From Concept to Prototype</h2>
        </div>
        <ol className="timeline">
          {timeline.map((item) => (
            <li key={item.step}>
              {item.image ? (
                <button
                  type="button"
                  className="timeline-card"
                  onClick={() => onOpen({ src: item.image!, caption: item.step, alt: `${item.step} stage` })}
                >
                  <img src={item.image} alt={`${item.step} stage`} />
                  <span>{item.step}</span>
                </button>
              ) : (
                <div className="timeline-card empty">
                  <div className={item.step === 'Testing' ? 'blank-slot' : 'empty-frame'}>
                    {item.step === 'Testing' ? <span className="sr-only">Testing image slot blank</span> : <span>{item.caption || 'Photograph pending'}</span>}
                  </div>
                  <span>{item.step}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Gallery() {
  const [kind, setKind] = useState<'build' | 'cad'>('build')
  const [index, setIndex] = useState<number | null>(null)
  const items = kind === 'build' ? galleryPhotos : galleryCad
  const lightboxItems = items.map((item) => ({
    src: item.file,
    caption: item.caption,
    alt: item.kind === 'cad' ? `${item.caption}. CubeSat design model CAD render.` : item.caption,
  }))

  return (
    <section className="section" id="gallery" aria-labelledby="gallery-title">
      <div className="section-inner">
        <div className="section-heading gallery-heading">
          <h2 id="gallery-title">Photo Gallery</h2>
          <div className="filter-row" role="group" aria-label="Gallery filters">
            <button type="button" aria-pressed={kind === 'build'} onClick={() => setKind('build')}>
              Build photos
            </button>
            <button type="button" aria-pressed={kind === 'cad'} onClick={() => setKind('cad')}>
              CAD renders
            </button>
          </div>
        </div>
        <div className={kind === 'build' ? 'masonry' : 'masonry cad-masonry'}>
          {items.map((item, itemIndex) => (
            <button key={item.id} type="button" className="masonry-card" onClick={() => setIndex(itemIndex)}>
              <img src={item.file} alt={item.caption} loading="lazy" />
              <span>{item.caption}</span>
            </button>
          ))}
        </div>
      </div>
      {index !== null ? (
        <Lightbox items={lightboxItems} index={index} onClose={() => setIndex(null)} onIndex={setIndex} />
      ) : null}
    </section>
  )
}

function youtubeId(url: string) {
  try {
    const parsed = new URL(url)
    if (parsed.hostname.includes('youtu.be')) return parsed.pathname.replace('/', '')
    return parsed.searchParams.get('v')
  } catch {
    return null
  }
}

function DemoEmbed({ url }: { url: string }) {
  const [started, setStarted] = useState(false)
  const id = youtubeId(url)
  if (!id) {
    return (
      <p>
        <a href={url} target="_blank" rel="noreferrer">
          Open demonstration
        </a>
      </p>
    )
  }
  if (!started) {
    return (
      <button type="button" className="btn demo-play" onClick={() => setStarted(true)}>
        Play demonstration
      </button>
    )
  }
  return (
    <>
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?rel=0`}
        title="OptiCore product demonstration"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <p className="credit">
        <a href={url} target="_blank" rel="noreferrer">
          Open demonstration on YouTube
        </a>
      </p>
    </>
  )
}

export function Demo() {
  return (
    <section className="section" id="video" aria-labelledby="video-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="video-title">Product Demonstration</h2>
        </div>
        <div className="demo-frame">
          {site.demoYouTubeUrl ? (
            <DemoEmbed url={site.demoYouTubeUrl} />
          ) : (
            <div className="empty-frame wide">
              <span>Demonstration video pending</span>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  const [open, setOpen] = useState(false)

  return (
    <footer className="site-footer">
      <div className="section-inner footer-inner">
        <p className="footer-mark">{site.productName}</p>
        <div className="credits">
          <button
            type="button"
            className="credits-toggle"
            aria-expanded={open}
            aria-controls="image-credits"
            onClick={() => setOpen((value) => !value)}
          >
            Image credits
          </button>
          {open ? (
            <div id="image-credits" className="credits-panel">
              <p>
                School photograph: Academies of Loudoun from bus loop, Vahurzpu,{' '}
                <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">
                  CC BY-SA 4.0
                </a>
                , via{' '}
                <a href="https://commons.wikimedia.org/wiki/File:Academies_of_Loudoun_from_bus_loop.jpg" target="_blank" rel="noreferrer">
                  Wikimedia Commons
                </a>
                .
              </p>
              <p>
                Future chapter image: PREFIRE CubeSat in Earth Orbit (Artist&apos;s Concept),{' '}
                <a href="https://science.nasa.gov/photojournal/prefire-cubesat-in-earth-orbit-artists-concept/" target="_blank" rel="noreferrer">
                  NASA/JPL-Caltech
                </a>
                . Illustrative only. It does not show OptiCore.
              </p>
              <p>
                Earth imagery: The Blue Marble, Apollo 17, NASA, public domain. Horizon and globe crops were prepared for this site.
              </p>
              <p>
                Goddard Space Flight Center photograph supplied by the team.
              </p>
              <p>
                Prototype enclosure photographs and the relay terminal wiring photograph were supplied by the team.
              </p>
              <p>
                United Nations Sustainable Development Goal icons are used without implying endorsement.
              </p>
              <p>
                NASA imagery does not imply NASA endorsement.
              </p>
              <p>
                The 18650 cell in the product section: {site.batteryImageCredit}
              </p>
              <p>Component catalog images were prepared from the sources below and centered for the catalog.</p>
              <ul className="credits-list">
                {buildParts
                  .filter((part) => part.imageCredit)
                  .map((part) => (
                    <li key={part.id}>
                      {part.name}: {part.imageCredit}
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
