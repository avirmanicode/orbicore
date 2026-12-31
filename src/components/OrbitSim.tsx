import { useEffect, useRef, useState } from 'react'
import { site } from '../content/site'
import { useIsVisible, usePageVisible } from '../hooks/useMedia'

const PERIOD = site.orbit.periodMin
const SUNLIGHT = site.orbit.sunlightMin
const RETURN_WINDOW = 6

type Mode = 'without' | 'with'
type Phase = 'eclipse' | 'return' | 'sunlight'

function phaseOf(minutes: number): Phase {
  if (minutes >= SUNLIGHT) return 'eclipse'
  if (minutes < RETURN_WINDOW) return 'return'
  return 'sunlight'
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

function copyFor(mode: Mode, phase: Phase) {
  if (phase === 'eclipse') {
    return {
      status: 'Battery discharging',
      body: 'The satellite relies on its battery as temperatures may fall.',
    }
  }
  if (phase === 'return') {
    return mode === 'without'
      ? {
          status: 'Cold-charging risk',
          body: 'Charging may begin before the battery has warmed, contributing to battery degradation.',
        }
      : {
          status: 'Warming before charging',
          body: 'OrbiCore delays charging until the battery is warm enough.',
        }
  }
  return mode === 'without'
    ? {
        status: 'Battery charging',
        body: 'Solar panels supply power to recharge the battery.',
      }
    : {
        status: 'Temperature-controlled charging',
        body: 'Charging is permitted once the battery reaches an appropriate temperature.',
      }
}

function phaseLabel(phase: Phase) {
  if (phase === 'eclipse') return 'Eclipse'
  if (phase === 'return') return 'Returning to sunlight'
  return 'Sunlight'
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
  const canvasWrapRef = useRef<HTMLDivElement>(null)
  const earthRef = useRef<HTMLImageElement | null>(null)
  const [earthReady, setEarthReady] = useState(false)
  const [minutes, setMinutes] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [mode, setMode] = useState<Mode>('without')
  const visible = useIsVisible(wrapRef)
  const pageVisible = usePageVisible()
  const phase = phaseOf(minutes)
  const copy = copyFor(mode, phase)
  const shown = Math.min(PERIOD, minutes)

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
        return next >= PERIOD ? next - PERIOD : next
      })
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, visible, pageVisible])

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = canvasWrapRef.current
    if (!canvas || !wrap) return

    const draw = () => {
      const rect = wrap.getBoundingClientRect()
      const width = Math.max(280, Math.floor(rect.width))
      const height = Math.max(240, Math.floor(Math.min(width * 0.78, 460)))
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

      const starCount = 36
      let seed = 19
      const nextStar = () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
      }
      for (let i = 0; i < starCount; i += 1) {
        ctx.fillStyle = `rgba(220, 230, 238, ${0.22 + nextStar() * 0.2})`
        ctx.beginPath()
        ctx.arc(nextStar() * width, nextStar() * height, 0.6 + nextStar() * 0.35, 0, Math.PI * 2)
        ctx.fill()
      }

      const cx = width * 0.5
      const cy = height * 0.52
      const radius = Math.min(width, height) * (width < 520 ? 0.2 : 0.23)
      const rx = radius * 1.78
      const ry = radius * 1.78

      const sunGlow = ctx.createRadialGradient(cx - rx * 0.92, cy, 8, cx - rx * 0.92, cy, radius * 2.2)
      sunGlow.addColorStop(0, 'rgba(214, 176, 96, 0.22)')
      sunGlow.addColorStop(1, 'rgba(214, 176, 96, 0)')
      ctx.fillStyle = sunGlow
      ctx.fillRect(0, 0, width, height)

      const sunSpan = (SUNLIGHT / PERIOD) * Math.PI * 2
      const sunStart = Math.PI - sunSpan / 2
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry * 0.72, 0, sunStart, sunStart + sunSpan)
      ctx.strokeStyle = 'rgba(214, 176, 96, 0.72)'
      ctx.lineWidth = 1.4
      ctx.stroke()
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry * 0.72, 0, sunStart + sunSpan, sunStart + Math.PI * 2)
      ctx.strokeStyle = 'rgba(110, 158, 196, 0.78)'
      ctx.lineWidth = 1.4
      ctx.stroke()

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
      ctx.arc(cx, cy, radius + 2.2, -Math.PI * 0.55, Math.PI * 0.55)
      ctx.strokeStyle = 'rgba(167, 221, 244, 0.42)'
      ctx.lineWidth = 1.8
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(cx, cy, radius + 2.2, Math.PI * 0.45, Math.PI * 1.55)
      ctx.strokeStyle = 'rgba(70, 110, 150, 0.32)'
      ctx.lineWidth = 1.6
      ctx.stroke()

      const sat = satellitePoint(minutes, cx, cy, rx, ry)
      const lit = phase !== 'eclipse'
      ctx.save()
      ctx.translate(sat.x, sat.y)
      ctx.beginPath()
      ctx.arc(0, 0, width < 520 ? 14 : 17, 0, Math.PI * 2)
      ctx.fillStyle = lit ? 'rgba(214, 176, 96, 0.14)' : 'rgba(110, 158, 196, 0.18)'
      ctx.fill()
      ctx.rotate(Math.sin(sat.angle) * 0.18)
      drawCraft(ctx, width < 520 ? 1.15 : 1.4, lit)
      ctx.restore()

      ctx.fillStyle = '#a7ddf4'
      ctx.font = '11px "Roboto Mono", monospace'
      const label = copy.status
      const labelWidth = ctx.measureText(label).width
      const labelX = sat.x > width - labelWidth - 16 ? sat.x - labelWidth - 10 : sat.x + 16
      const labelY = sat.y < 22 ? sat.y + 24 : sat.y - 12
      ctx.fillText(label, Math.max(6, Math.min(width - labelWidth - 6, labelX)), labelY)
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [earthReady, minutes, phase, copy.status])

  return (
    <div className="orbit-sim" ref={wrapRef}>
      <div className="orbit-layout">
        <div className="orbit-visual-col" ref={canvasWrapRef}>
          <canvas
            ref={canvasRef}
            className="orbit-canvas"
            aria-label="Simulated CubeSat moving between sunlight and eclipse around Earth"
          />
        </div>
        <div className="orbit-copy">
          <h3>OrbiCore in Orbit</h3>
          <p className="sim-caption">Illustrative simulation</p>
          <div className="mode-toggle" role="group" aria-label="Controller comparison">
            <button type="button" aria-pressed={mode === 'without'} onClick={() => setMode('without')}>
              Without OrbiCore
            </button>
            <button type="button" aria-pressed={mode === 'with'} onClick={() => setMode('with')}>
              With OrbiCore
            </button>
          </div>
          <p className="mono orbit-phase">{phaseLabel(phase)}</p>
          <p className="orbit-status">{copy.status}</p>
          <p className="orbit-explain">{copy.body}</p>
          <p className="orbit-stat mono">≈5,500 orbits per year</p>
        </div>
      </div>

      <div className="orbit-timeline-bar">
        <button type="button" onClick={() => setPlaying((value) => !value)} aria-pressed={playing}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <label className="time-scrub">
          <span className="sr-only">Orbital time in minutes</span>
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
          <span className="timeline-marks" aria-hidden="true">
            <i style={{ left: '0%' }}>0</i>
            <i style={{ left: `${(SUNLIGHT / PERIOD) * 100}%` }}>60</i>
            <i style={{ left: '100%' }}>95</i>
          </span>
        </label>
        <button
          type="button"
          onClick={() => {
            setPlaying(false)
            setMinutes(0)
          }}
        >
          Restart
        </button>
        <span className="mono orbit-clock">{shown.toFixed(1)} min</span>
      </div>
    </div>
  )
}
