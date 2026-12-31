import { useEffect, useRef } from 'react'

export type LightboxItem = {
  src: string
  caption: string
  alt: string
}

type LightboxProps = {
  items: LightboxItem[]
  index: number
  onClose: () => void
  onIndex: (index: number) => void
}

export function Lightbox({ items, index, onClose, onIndex }: LightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const item = items[index]

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndex((index + 1) % items.length)
      if (event.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length)
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus()
    }
  }, [index, items.length, onClose, onIndex])

  if (!item) return null

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={item.caption} onClick={onClose}>
      <div className="lightbox-panel" onClick={(event) => event.stopPropagation()}>
        <div className="lightbox-bar">
          <p>{item.caption}</p>
          <button ref={closeRef} type="button" className="icon-btn" onClick={onClose} aria-label="Close image viewer">
            Close
          </button>
        </div>
        <img src={item.src} alt={item.alt} />
        <div className="lightbox-nav">
          <button type="button" onClick={() => onIndex((index - 1 + items.length) % items.length)}>
            Previous
          </button>
          <span className="mono">
            {index + 1} / {items.length}
          </span>
          <button type="button" onClick={() => onIndex((index + 1) % items.length)}>
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
