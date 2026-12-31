import { useEffect, useId, useRef, useState } from 'react'
import { site } from '../content/site'
import { usePrefersReducedMotion } from '../hooks/useMedia'

type FeatureId = (typeof site.features)[number]['id']

type Point = { x: number; y: number }

function centerOf(el: HTMLElement, root: DOMRect): Point {
  const box = el.getBoundingClientRect()
  return {
    x: box.left + box.width / 2 - root.left,
    y: box.top + box.height / 2 - root.top,
  }
}

function FeatureVisual({ id }: { id: FeatureId }) {
  if (id === 'thermal') {
    return (
      <div className="feat-visual feat-thermal" aria-hidden="true">
        <span className="heat-wave" />
        <span className="heat-wave delay" />
      </div>
    )
  }
  if (id === 'health') {
    return (
      <div className="feat-visual feat-health" aria-hidden="true">
        <span className="trace v" />
        <span className="trace i" />
        <span className="trace t" />
      </div>
    )
  }
  return (
    <div className="feat-visual feat-voltage" aria-hidden="true">
      <span className="limit-rail">
        <i className="limit-window" />
      </span>
    </div>
  )
}

export function FeatureStage() {
  const rootRef = useRef<HTMLDivElement>(null)
  const batteryRef = useRef<HTMLDivElement>(null)
  const moduleRefs = useRef<Record<string, HTMLButtonElement | null>>({})
  const [selected, setSelected] = useState<FeatureId>('thermal')
  const [batteryOk, setBatteryOk] = useState(true)
  const [lines, setLines] = useState<{ id: FeatureId; from: Point; to: Point }[]>([])
  const [box, setBox] = useState({ w: 0, h: 0 })
  const reduced = usePrefersReducedMotion()
  const labelId = useId()
  const feature = site.features.find((item) => item.id === selected) ?? site.features[0]

  useEffect(() => {
    const root = rootRef.current
    const battery = batteryRef.current
    if (!root || !battery) return

    const measure = () => {
      const rootBox = root.getBoundingClientRect()
      setBox({ w: rootBox.width, h: rootBox.height })
      const to = centerOf(battery, rootBox)
      setLines(
        site.features.map((item) => {
          const node = moduleRefs.current[item.id]
          return {
            id: item.id,
            from: node ? centerOf(node, rootBox) : to,
            to,
          }
        }),
      )
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [selected, batteryOk])

  return (
    <div className={reduced ? 'feature-stage reduced' : 'feature-stage'} ref={rootRef}>
      <svg
        className="feature-lines"
        width={box.w}
        height={box.h}
        viewBox={`0 0 ${Math.max(box.w, 1)} ${Math.max(box.h, 1)}`}
        aria-hidden="true"
      >
        {lines.map((line) => (
          <line
            key={line.id}
            x1={line.from.x}
            y1={line.from.y}
            x2={line.to.x}
            y2={line.to.y}
            className={line.id === selected ? 'on' : undefined}
          />
        ))}
      </svg>

      {site.features.map((item) => (
        <button
          key={item.id}
          type="button"
          ref={(node) => {
            moduleRefs.current[item.id] = node
          }}
          className={`feature-mod mod-${item.id}${item.id === selected ? ' selected' : ''}`}
          aria-pressed={item.id === selected}
          onClick={() => setSelected(item.id)}
        >
          {item.title}
          {item.status === 'planned' ? <span className="planned-label">Planned development</span> : null}
        </button>
      ))}

      <div className="feature-battery" ref={batteryRef}>
        {batteryOk ? (
          <img
            src={site.batteryImage}
            alt="Lithium-ion battery cell"
            onLoad={() => setBatteryOk(true)}
            onError={() => setBatteryOk(false)}
          />
        ) : (
          <div className="battery-pending" aria-label="Battery photograph pending" />
        )}
      </div>

      <div className="feature-readout" aria-labelledby={labelId} key={feature.id}>
        <p id={labelId} className="feature-readout-title">
          {feature.title}
        </p>
        <FeatureVisual id={feature.id} />
        <p>{feature.body}</p>
      </div>
    </div>
  )
}
