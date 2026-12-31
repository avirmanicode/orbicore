import { useMemo, useState } from 'react'
import { cadAnnotations } from '../content/annotations'
import { cadViews } from '../content/site'

const assembly = [
  { id: 'closed', label: 'Assembled' },
  { id: 'open', label: 'Open drawers' },
  { id: 'exploded', label: 'Exploded' },
  { id: 'internal', label: 'Internal structure' },
]

const drawers = [
  { id: 'cells', label: 'Cells' },
  { id: 'charge', label: 'Charge + Sense' },
  { id: 'switches', label: 'Switches' },
  { id: 'brain', label: 'Brain' },
]

const perspectives = [
  { id: 'top', label: 'Top' },
  { id: 'front', label: 'Front' },
  { id: 'side', label: 'Side' },
  { id: 'back', label: 'Rear' },
]

export function Inspector() {
  const [viewId, setViewId] = useState('closed')
  const [zoom, setZoom] = useState(1)
  const view = useMemo(() => cadViews.find((item) => item.id === viewId) ?? cadViews[0], [viewId])
  const notes = cadAnnotations[view.id] ?? []

  const select = (id: string) => {
    setViewId(id)
    setZoom(1)
  }

  return (
    <div className="inspector">
      <div className="inspector-head">
        <div>
          <p className="kicker">CubeSat display concept</p>
          <h3>Exploded-view inspection</h3>
        </div>
        <p className="inspector-note">
          Annotated CAD renders of the display concept. This is not a manipulable 3D model, and it is not the FlatSat test board.
        </p>
      </div>

      <div className="inspector-controls">
        <div className="control-group" role="group" aria-label="Assembly views">
          {assembly.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={viewId === item.id}
              onClick={() => select(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="control-group" role="group" aria-label="Drawer close-ups">
          {drawers.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={viewId === item.id}
              onClick={() => select(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="control-group" role="group" aria-label="Perspectives">
          {perspectives.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={viewId === item.id}
              onClick={() => select(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="inspector-stage">
        <div className="inspector-view">
          <div className="inspector-zoom" style={{ transform: `scale(${zoom})` }}>
            <div className="inspector-figure">
              <img key={view.id} src={view.file} alt={`${view.caption}. CubeSat display concept CAD render.`} />
              <div className="inspector-annotations" aria-hidden="true">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none">
                  {notes.map((note) => (
                    <g key={note.id}>
                      <line x1={note.x} y1={note.y} x2={note.lx} y2={note.ly} />
                      <circle cx={note.x} cy={note.y} r="0.7" />
                    </g>
                  ))}
                </svg>
                {notes.map((note) => (
                  <span
                    key={note.id}
                    className={note.align === 'right' ? 'ann-label right' : 'ann-label'}
                    style={{ left: `${note.lx}%`, top: `${note.ly}%` }}
                  >
                    <span className="ann-full">{note.label}</span>
                    <span className="ann-short">{note.short ?? note.label}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <p className="callout">{view.group === 'drawer' ? drawers.find((item) => item.id === view.id)?.label : 'Display concept CAD'}</p>
        </div>
        <aside className="inspector-aside">
          <p className="mono">{view.caption}</p>
          <p>{view.note}</p>
          <ul className="ann-list">
            {notes.map((note) => (
              <li key={note.id}>{note.label}</li>
            ))}
          </ul>
          <div className="zoom-row">
            <button type="button" onClick={() => setZoom((value) => Math.min(2.4, Number((value + 0.2).toFixed(1))))}>
              Zoom in
            </button>
            <button type="button" onClick={() => setZoom((value) => Math.max(1, Number((value - 0.2).toFixed(1))))}>
              Zoom out
            </button>
            <button
              type="button"
              onClick={() => {
                setViewId('closed')
                setZoom(1)
              }}
            >
              Return to overview
            </button>
          </div>
          <p className="mono zoom-readout">Zoom {zoom.toFixed(1)}x</p>
        </aside>
      </div>
    </div>
  )
}
