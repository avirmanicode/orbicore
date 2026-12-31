import { useEffect, useRef } from 'react'

type Star = { x: number; y: number; r: number; a: number }

function makeStars(count: number, seed: number): Star[] {
  let state = seed
  const next = () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
  const stars: Star[] = []
  let attempts = 0
  while (stars.length < count && attempts < count * 30) {
    attempts += 1
    const x = next()
    const y = next()
    const tooClose = stars.some((star) => {
      const dx = star.x - x
      const dy = star.y - y
      return dx * dx + dy * dy < 0.0042
    })
    if (tooClose) continue
    const bright = next() > 0.78
    stars.push({
      x,
      y,
      r: bright ? 1.05 + next() * 0.35 : 0.7 + next() * 0.35,
      a: bright ? 0.52 + next() * 0.16 : 0.28 + next() * 0.16,
    })
  }
  return stars
}

export function Starfield() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const draw = () => {
      const width = Math.max(1, Math.floor(window.innerWidth))
      const height = Math.max(1, Math.floor(window.innerHeight))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)

      const count = Math.round(Math.min(88, Math.max(40, (width * height) / 17000)))
      const stars = makeStars(count, 42)
      stars.forEach((star) => {
        ctx.fillStyle = `rgba(220, 230, 238, ${star.a})`
        ctx.beginPath()
        ctx.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2)
        ctx.fill()
      })
    }

    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [])

  return (
    <div className="page-sky" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  )
}
