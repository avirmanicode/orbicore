import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { useIsVisible, usePageVisible, usePrefersReducedMotion } from '../hooks/useMedia'

const PERIOD = site.orbit.periodMin
const SUNLIGHT = site.orbit.sunlightMin

type Condition = 'below' | 'above'

function phaseOf(minutes: number) {
  return minutes < SUNLIGHT ? 'sunlight' : 'eclipse'
}

function orbitAngle(minutes: number) {
  const sunSpan = (SUNLIGHT / PERIOD) * Math.PI * 2
  const sunStart = Math.PI - sunSpan / 2
  if (minutes < SUNLIGHT) {
    return sunStart + (minutes / SUNLIGHT) * sunSpan
  }
  const eclipseSpan = Math.PI * 2 - sunSpan
  return sunStart + sunSpan + ((minutes - SUNLIGHT) / (PERIOD - SUNLIGHT)) * eclipseSpan
}

function satellitePoint(minutes: number, cx: number, cy: number, rx: number, ry: number) {
  const angle = orbitAngle(minutes)
  return {
    x: cx + Math.cos(angle) * rx,
    y: cy + Math.sin(angle) * ry * 0.72,
    angle,
  }
}

function controllerStatus(kind: 'fixed' | 'orbicore', minutes: number, condition: Condition) {
  const phase = phaseOf(minutes)
  if (phase === 'eclipse') {
    return {
      solar: 'Unavailable',
      battery: 'Discharging',
      thermal: kind === 'orbicore' ? 'Thermal management active' : 'No cold-charge protection',
    }
  }
  if (condition === 'above') {
    return {
      solar: 'Available',
      battery: 'Charging',
      thermal: 'At or above the charging condition',
    }
  }
  if (kind === 'fixed') {
    return {
      solar: 'Available',
      battery: 'Charging without cold-charge protection',
      thermal: 'Below the charging condition',
    }
  }
  return {
    solar: 'Available',
    battery: 'Charging held',
    thermal: 'Heater warming',
  }
}

function drawCraft(ctx: CanvasRenderingContext2D, scale: number, lit: boolean) {
  const body = lit ? '#e7eef3' : '#b9c4ce'
  const edge = lit ? '#f4f8fb' : '#d5dee6'
  const cell = lit ? '#1f5f93' : '#163e62'
  const panel = lit ? '#2a74ad' : '#1b4d74'

  ctx.save()
  ctx.scale(scale, scale)

  ctx.fillStyle = panel
  ctx.fillRect(-22, -5, 10, 11)
  ctx.fillRect(12, -5, 10, 11)
  ctx.strokeStyle = 'rgba(167, 221, 244, 0.7)'
  ctx.lineWidth = 0.6
  ctx.strokeRect(-22, -5, 10, 11)
  ctx.strokeRect(12, -5, 10, 11)
  ctx.beginPath()
  ctx.moveTo(-17, -5)
  ctx.lineTo(-17, 6)
  ctx.moveTo(17, -5)
  ctx.lineTo(17, 6)
  ctx.stroke()

  ctx.fillStyle = body
  ctx.beginPath()
  ctx.moveTo(-10, -12)
  ctx.lineTo(8, -12)
  ctx.lineTo(12, -8)
  ctx.lineTo(12, 10)
  ctx.lineTo(-10, 10)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = lit ? '#d5dee6' : '#9eabb6'
  ctx.beginPath()
  ctx.moveTo(8, -12)
  ctx.lineTo(12, -8)
  ctx.lineTo(12, 10)
  ctx.lineTo(8, 10)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = cell
  for (let row = 0; row < 4; row += 1) {
    ctx.fillRect(8.6, -7.2 + row * 4.1, 2.8, 3.4)
  }

  ctx.strokeStyle = lit ? '#8aa0b0' : '#6d7c88'
  ctx.lineWidth = 0.7
  for (let i = 1; i < 4; i += 1) {
    const y = -12 + i * 5.4
    ctx.beginPath()
    ctx.moveTo(-10, y)
    ctx.lineTo(8, y)
    ctx.stroke()
  }

  ctx.fillStyle = panel
  ctx.fillRect(-8, -11.2, 14, 3.2)

  ctx.strokeStyle = edge
  ctx.lineWidth = 1
  ctx.strokeRect(-10.4, -12.4, 22.6, 22.6)

  ctx.fillStyle = edge
  ctx.fillRect(-9.2, -14.2, 1.4, 2.2)
  ctx.fillRect(6.6, -14.2, 1.4, 2.2)
  ctx.restore()
}

export function OrbitSim() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const earthRef = useRef<HTMLImageElement | null>(null)
  const [earthReady, setEarthReady] = useState(false)
  const [minutes, setMinutes] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [condition, setCondition] = useState<Condition>('below')
  const reduced = usePrefersReducedMotion()
  const visible = useIsVisible(wrapRef)
  const pageVisible = usePageVisible()
  const phase = phaseOf(minutes)

  useEffect(() => {
    const image = new Image()
    image.src = '/media/earth/earth-day.webp'
    image.onload = () => {
      earthRef.current = image
      setEarthReady(true)
    }
  }, [])

  useEffect(() => {
    if (!playing || !visible || !pageVisible) return
    let frame = 0
    let last = performance.now()
    const step = (now: number) => {
      const delta = (now - last) / 1000
      last = now
      setMinutes((value) => {
        const next = value + delta * (PERIOD / 28)
        return next >= PERIOD ? 0 : next
      })
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, visible, pageVisible])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const draw = () => {
      const rect = wrap.getBoundingClientRect()
      const width = Math.max(300, Math.floor(rect.width))
      const ratio = width < 560 ? 0.78 : 0.52
      const height = Math.max(240, Math.floor(width * ratio))
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.fillStyle = '#070a0d'
      ctx.fillRect(0, 0, width, height)

      const starCount = 42
      let seed = 19
      const nextStar = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
      }
      for (let i = 0; i < starCount; i += 1) {
        ctx.fillStyle = `rgba(220, 230, 238, ${0.28 + nextStar() * 0.22})`
        ctx.beginPath()
        ctx.arc(nextStar() * width, nextStar() * height, 0.7 + nextStar() * 0.4, 0, Math.PI * 2)
        ctx.fill()
      }

      const cx = width * 0.5
      const cy = height * 0.54
      const radius = Math.min(width, height) * (width < 560 ? 0.2 : 0.22)
      const rx = radius * 1.85
      const ry = radius * 1.85

      const sunGlow = ctx.createRadialGradient(cx - rx * 0.92, cy, 8, cx - rx * 0.92, cy, radius * 2.4)
      sunGlow.addColorStop(0, 'rgba(255, 214, 140, 0.28)')
      sunGlow.addColorStop(1, 'rgba(255, 214, 140, 0)')
      ctx.fillStyle = sunGlow
      ctx.fillRect(0, 0, width, height)

      ctx.save()
      const sunSpan = (SUNLIGHT / PERIOD) * Math.PI * 2
      const sunStart = Math.PI - sunSpan / 2
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry * 0.72, 0, sunStart, sunStart + sunSpan)
      ctx.strokeStyle = 'rgba(255, 214, 140, 0.78)'
      ctx.lineWidth = 1.8
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry * 0.72, 0, sunStart + sunSpan, sunStart + Math.PI * 2)
      ctx.strokeStyle = 'rgba(92, 122, 158, 0.9)'
      ctx.lineWidth = 1.8
      ctx.stroke()
      ctx.restore()

      const earth = earthRef.current
      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.clip()
      if (earth) {
        ctx.drawImage(earth, cx - radius, cy - radius, radius * 2, radius * 2)
      } else {
        ctx.fillStyle = '#1b4f78'
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)
      }
      const shade = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy)
      shade.addColorStop(0, 'rgba(255, 220, 150, 0.08)')
      shade.addColorStop(0.38, 'rgba(7, 10, 13, 0)')
      shade.addColorStop(0.5, 'rgba(4, 8, 16, 0.28)')
      shade.addColorStop(0.62, 'rgba(3, 6, 12, 0.72)')
      shade.addColorStop(1, 'rgba(2, 4, 10, 0.9)')
      ctx.fillStyle = shade
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2)
      ctx.restore()

      ctx.beginPath()
      ctx.arc(cx, cy, radius + 2.5, -Math.PI * 0.55, Math.PI * 0.55)
      ctx.strokeStyle = 'rgba(167, 221, 244, 0.55)'
      ctx.lineWidth = 2.4
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, radius + 2.5, Math.PI * 0.45, Math.PI * 1.55)
      ctx.strokeStyle = 'rgba(70, 110, 150, 0.35)'
      ctx.lineWidth = 2
      ctx.stroke()

      ctx.fillStyle = 'rgba(255, 220, 160, 0.92)'
      ctx.font = '12px "Roboto Mono", monospace'
      ctx.fillText('SUNLIGHT', Math.max(10, cx - rx - 4), Math.max(16, cy - ry * 0.72 - 12))
      ctx.fillStyle = 'rgba(150, 176, 204, 0.95)'
      const eclipseLabel = 'ECLIPSE'
      ctx.fillText(eclipseLabel, Math.min(width - 68, cx + rx - 52), Math.max(16, cy - ry * 0.72 - 12))

      const sat = satellitePoint(minutes, cx, cy, rx, ry)
      const lit = phase === 'sunlight'
      ctx.save()
      ctx.translate(sat.x, sat.y)
      ctx.beginPath()
      ctx.arc(0, 0, width < 560 ? 16 : 20, 0, Math.PI * 2)
      ctx.fillStyle = lit ? 'rgba(255, 214, 140, 0.16)' : 'rgba(92, 122, 158, 0.22)'
      ctx.fill()
      ctx.rotate(Math.sin(sat.angle) * 0.18)
      drawCraft(ctx, width < 560 ? 1.35 : 1.7, lit)
      ctx.restore()

      ctx.fillStyle = '#a7ddf4'
      ctx.font = '12px "Roboto Mono", monospace'
      const labelX = sat.x > width - 90 ? sat.x - 78 : sat.x + 20
      const labelY = sat.y < 28 ? sat.y + 28 : sat.y - 16
      ctx.fillText('CubeSat', labelX, labelY)
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [earthReady, minutes, phase, reduced])

  const fixed = controllerStatus('fixed', minutes, condition)
  const orbicore = controllerStatus('orbicore', minutes, condition)
  const shown = Math.min(PERIOD, minutes)

  return (
    <div className="orbit-sim" ref={wrapRef}>
      <div className="inspector-head">
        <div>
          <p className="kicker">Educational orbital cycle</p>
          <h3>95-minute orbital simulation</h3>
        </div>
        <p className="inspector-note">
          Educational representation of the experimental orbital cycle. This is not a validated model of spacecraft operation, and it does not show measured temperatures or test results.
        </p>
      </div>

      <canvas ref={canvasRef} className="orbit-canvas" aria-label="Simulated CubeSat moving between sunlight and eclipse around Earth" />

      <div className="orbit-controls">
        <button type="button" onClick={() => setPlaying(true)} disabled={playing}>
          Play
        </button>
        <button type="button" onClick={() => setPlaying(false)} disabled={!playing}>
          Pause
        </button>
        <button
          type="button"
          onClick={() => {
            setPlaying(false)
            setMinutes(0)
          }}
        >
          Restart
        </button>
        <label className="time-scrub">
          <span className="mono">
            {shown.toFixed(1)} min · {phase === 'sunlight' ? 'Sunlight' : 'Eclipse'}
          </span>
          <input
            type="range"
            min={0}
            max={PERIOD}
            step={0.1}
            value={Number(shown.toFixed(1))}
            aria-label="Orbital time in minutes"
            onChange={(event) => {
              setPlaying(false)
              setMinutes(Number(event.target.value))
            }}
          />
        </label>
      </div>

      <div className="orbit-timeline" aria-hidden="true">
        <span className="sun-span">Sunlight {SUNLIGHT} min</span>
        <span className="eclipse-span">Eclipse {PERIOD - SUNLIGHT} min</span>
        <i style={{ left: `${(shown / PERIOD) * 100}%` }} />
      </div>

      <div className="condition-row" role="group" aria-label="Illustrative battery condition">
        <button type="button" aria-pressed={condition === 'below'} onClick={() => setCondition('below')}>
          Below minimum charging temperature
        </button>
        <button type="button" aria-pressed={condition === 'above'} onClick={() => setCondition('above')}>
          At or above minimum charging temperature
        </button>
      </div>

      <div className="compare-grid">
        <article>
          <h4>Fixed-limit controller</h4>
          <p>Conventional controller without cold-charge protection.</p>
          <dl>
            <div><dt>Solar power</dt><dd>{fixed.solar}</dd></div>
            <div><dt>Battery</dt><dd>{fixed.battery}</dd></div>
            <div><dt>Thermal</dt><dd>{fixed.thermal}</dd></div>
          </dl>
        </article>
        <article>
          <h4>OrbiCore</h4>
          <p>Temperature-dependent controller with polyimide heating film.</p>
          <dl>
            <div><dt>Solar power</dt><dd>{orbicore.solar}</dd></div>
            <div><dt>Battery</dt><dd>{orbicore.battery}</dd></div>
            <div><dt>Thermal</dt><dd>{orbicore.thermal}</dd></div>
          </dl>
        </article>
      </div>
      <p className="sim-params mono">
        Lithium-ion · {PERIOD} min orbit · {SUNLIGHT} min sunlight · {PERIOD - SUNLIGHT} min eclipse · qualitative conditions only
      </p>
    </div>
  )
}
