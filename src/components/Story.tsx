import { useEffect, useMemo, useRef, useState } from 'react'
import { site, storyChapters } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMedia'

const HIGHLIGHT = 90

function shortestDelta(from: number, to: number) {
  let delta = (to - from) % 360
  if (delta > 180) delta -= 360
  if (delta < -180) delta += 360
  return delta
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2
}

export function Story() {
  const startRotation = HIGHLIGHT - -90
  const [index, setIndex] = useState(0)
  const [rotation, setRotation] = useState(startRotation)
  const [craft, setCraft] = useState(0)
  const indexRef = useRef(0)
  const rotationRef = useRef(startRotation)
  const displayRotation = useRef(startRotation)
  const craftRef = useRef(0)
  const animFrame = useRef(0)
  const [tab, setTab] = useState<'mission' | 'vision' | 'values'>('mission')
  const reduced = usePrefersReducedMotion()
  const reducedRef = useRef(reduced)
  const stageRef = useRef<HTMLDivElement>(null)
  const chapter = storyChapters[index]

  const animateTo = (target: number, craftTarget: number) => {
    cancelAnimationFrame(animFrame.current)
    if (reducedRef.current) {
      displayRotation.current = target
      craftRef.current = craftTarget
      setRotation(target)
      setCraft(craftTarget)
      return
    }
    const from = displayRotation.current
    const craftFrom = craftRef.current
    const start = performance.now()
    const duration = 820
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const eased = easeInOut(t)
      const next = from + (target - from) * eased
      const nextCraft = craftFrom + (craftTarget - craftFrom) * eased
      displayRotation.current = next
      craftRef.current = nextCraft
      setRotation(next)
      setCraft(nextCraft)
      if (t < 1) animFrame.current = requestAnimationFrame(tick)
    }
    animFrame.current = requestAnimationFrame(tick)
  }

  const select = (next: number) => {
    const bounded = (next + storyChapters.length) % storyChapters.length
    const base = -90 + bounded * 60
    const currentNodeAngle = base + rotationRef.current
    const delta = shortestDelta(currentNodeAngle, HIGHLIGHT)
    indexRef.current = bounded
    rotationRef.current += delta
    setIndex(bounded)
    const nextCraft = Math.max(-8, Math.min(8, craftRef.current + delta * 0.04))
    animateTo(rotationRef.current, nextCraft)
  }

  const selectRef = useRef(select)

  useEffect(() => {
    reducedRef.current = reduced
    selectRef.current = select
  })

  useEffect(() => {
    const node = stageRef.current
    if (!node) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault()
        selectRef.current(indexRef.current + 1)
      }
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault()
        selectRef.current(indexRef.current - 1)
      }
    }
    node.addEventListener('keydown', onKey)
    return () => {
      node.removeEventListener('keydown', onKey)
      cancelAnimationFrame(animFrame.current)
    }
  }, [])

  const nodes = useMemo(
    () =>
      storyChapters.map((item, itemIndex) => {
        const angle = ((-90 + itemIndex * 60 + rotation) * Math.PI) / 180
        return {
          item,
          itemIndex,
          left: 50 + Math.cos(angle) * 42,
          top: 46 + Math.sin(angle) * 38,
        }
      }),
    [rotation],
  )

  const panelText =
    tab === 'mission' ? site.mission : tab === 'vision' ? site.vision : null

  return (
    <section className="section story" id="story" aria-labelledby="story-title">
      <div className="section-inner">
        <div className="section-heading">
          <h2 id="story-title">Our Story</h2>
        </div>

        <div
          className="story-stage"
          ref={stageRef}
          tabIndex={0}
          aria-label="Story chapters. Use arrow keys to change chapter."
        >
          <article className="story-panel" key={chapter.id}>
            <h3>
              {chapter.number}. {chapter.title}
            </h3>
            <div className="story-media">
              {chapter.image ? (
                <img src={chapter.image} alt={chapter.imageAlt} />
              ) : (
                <div className="empty-frame">
                  <span>{chapter.emptyNote}</span>
                </div>
              )}
            </div>
            {chapter.body ? <p className="story-copy">{chapter.body}</p> : <p className="story-copy pending">Chapter copy pending.</p>}
            {chapter.credit ? <p className="credit">{chapter.credit}</p> : null}
            {chapter.sourceUrl ? (
              <p className="credit">
                Source:{' '}
                <a href={chapter.sourceUrl} target="_blank" rel="noreferrer">
                  {chapter.sourceLabel}
                </a>
              </p>
            ) : null}
            <div className="story-nav">
              <button type="button" onClick={() => select(index - 1)}>
                Previous
              </button>
              <div className="dots" aria-hidden="true">
                {storyChapters.map((item, dot) => (
                  <span key={item.id} className={dot === index ? 'dot on' : 'dot'} />
                ))}
              </div>
              <button type="button" onClick={() => select(index + 1)}>
                Next
              </button>
            </div>
          </article>

          <div className="orbit-earth" aria-hidden="true">
            <img src="/media/earth/earth-horizon.webp" alt="" />
          </div>
          <div className="orbit-visual">
            <svg className="orbit-ring" viewBox="0 0 100 100" aria-hidden="true">
              <ellipse cx="50" cy="46" rx="42" ry="38" />
              {nodes.map(({ item, left, top }) => (
                <circle key={item.id} cx={left} cy={top} r="1.15" />
              ))}
            </svg>
            <div className="craft" style={{ transform: `translate(-50%, -50%) rotate(${craft}deg)` }} aria-hidden="true">
              <img src="/media/cad/01-closed-cutout.webp" alt="" />
            </div>
            {nodes.map(({ item, itemIndex, left, top }) => (
              <button
                key={item.id}
                type="button"
                className={itemIndex === index ? 'orbit-node selected' : 'orbit-node'}
                style={{ left: `${left}%`, top: `${top}%` }}
                aria-pressed={itemIndex === index}
                onClick={() => select(itemIndex)}
              >
                {item.image ? <img src={item.image} alt="" /> : <span className="node-blank" />}
                <span>{item.short}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="chapter-chips" role="tablist" aria-label="Story chapters">
          {storyChapters.map((item, itemIndex) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              onClick={() => select(itemIndex)}
            >
              {item.number} {item.short}
            </button>
          ))}
        </div>

        <div className="mvv">
          <div className="mvv-tabs" role="tablist" aria-label="Mission, vision, and values">
            {(['mission', 'vision', 'values'] as const).map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                onClick={() => setTab(item)}
              >
                {item === 'mission' ? 'Mission' : item === 'vision' ? 'Vision' : 'Values'}
              </button>
            ))}
          </div>
          <div className="mvv-panel" role="tabpanel">
            {tab === 'values' ? (
              <ul className="value-list">
                {site.values.map((value) => (
                  <li key={value.title}>
                    <strong>{value.title}</strong>
                    <span>{value.body}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>{panelText}</p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
