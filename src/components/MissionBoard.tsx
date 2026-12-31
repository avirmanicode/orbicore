import { useState } from 'react'
import { site } from '../content/site'

type Chip = 'mission' | 'vision' | 'values'

const chips: { id: Chip; label: string }[] = [
  { id: 'mission', label: 'Mission' },
  { id: 'vision', label: 'Vision' },
  { id: 'values', label: 'Values' },
]

export function MissionBoard() {
  const [chip, setChip] = useState<Chip>('mission')

  return (
    <div className="pcb">
      <div className="pcb-board">
        <svg className="pcb-traces" viewBox="0 0 320 168" aria-hidden="true">
          <path className={chip === 'mission' ? 'trace on' : 'trace'} d="M52 84 H108 V42 H168" />
          <path className={chip === 'vision' ? 'trace on' : 'trace'} d="M160 84 H214" />
          <path className={chip === 'values' ? 'trace on' : 'trace'} d="M268 84 H214 V126 H168" />
          <circle cx="108" cy="42" r="2.2" />
          <circle cx="214" cy="126" r="2.2" />
        </svg>
        <div className="pcb-chips" role="tablist" aria-label="Mission, vision, and values">
          {chips.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={chip === item.id}
              className={`pcb-chip chip-${item.id}${chip === item.id ? ' selected' : ''}`}
              onClick={() => setChip(item.id)}
            >
              <span className="chip-pins" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="pcb-panel" role="tabpanel" key={chip}>
        {chip === 'values' ? (
          <ul className="value-list">
            {site.values.map((value) => (
              <li key={value.title}>
                <strong>{value.title}</strong>
                <span>{value.body}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>{chip === 'mission' ? site.mission : site.vision}</p>
        )}
      </div>
    </div>
  )
}
