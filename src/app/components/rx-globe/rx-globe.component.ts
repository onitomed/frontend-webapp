import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';

interface Place { lat: number, lon: number }
interface Point { x: number, y: number, z: number }
interface Job { start: number, patient: number, maker: number, candidates: number[], made: boolean }
interface Link { patient: number, maker: number, start: number, life: number, offset: number }

const BLUE = '#0061e0'
const GREEN = '#7ed958'
const PALE = '#b9d3f6'
const BACKGROUND = '#f6f6f6'
const DEGREE = Math.PI / 180
const TILT = 0.12
const SPIN = 5 * DEGREE

const clamp = (t: number, from: number, to: number) => Math.min(1, Math.max(0, (t - from) / (to - from)))
const ease = (u: number) => u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2

@Component({
    selector: 'app-rx-globe',
    template: '<canvas #canvas role="img" aria-label="ONITO connects medicine manufacturers and patients around the world"></canvas>',
    styleUrls: ['./rx-globe.component.css'],
    standalone: false
})
export class RxGlobeComponent implements AfterViewInit, OnDestroy {
  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>
  private ctx!: CanvasRenderingContext2D
  private patients: Place[] = []
  private makers: Place[] = []
  private busy = new Set<number>()
  private served = new Set<number>()
  private jobs: Job[] = []
  private links: Link[] = []
  private next = 0.6
  private frame = 0
  private visible = false
  private observer?: IntersectionObserver
  private still = matchMedia('(prefers-reduced-motion: reduce)').matches
  private width = 0
  private height = 0
  private radius = 0
  private scale = 1

  constructor(private zone: NgZone) {
    let seed = 7
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const count = 40
    for (let i = 0; i < count; i++) {
      const place = { lat: Math.asin((1 - 2 * (i + 0.5) / count) * 0.85) + (random() - 0.5) * 0.12, lon: i * 2.39996 + (random() - 0.5) * 0.3 }
      ;(i % 3 == 1 ? this.makers : this.patients).push(place)
    }
  }

  ngAfterViewInit(): void {
    this.ctx = this.canvas.nativeElement.getContext('2d')!
    if (this.still) {
      this.settle(12)
      this.render(12)
      addEventListener('resize', this.redraw)
      return
    }
    this.zone.runOutsideAngular(() => {
      this.observer = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting
        cancelAnimationFrame(this.frame)
        if (this.visible) this.frame = requestAnimationFrame(this.tick)
      })
      this.observer.observe(this.canvas.nativeElement)
    })
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame)
    this.observer?.disconnect()
    removeEventListener('resize', this.redraw)
  }

  private redraw = () => this.render(12)

  private tick = (now: number) => {
    this.render(now / 1000)
    if (this.visible) this.frame = requestAnimationFrame(this.tick)
  }

  private settle(t: number) {
    this.resize()
    this.patients.forEach((patient, i) => {
      const p = this.project(patient, t * SPIN)
      if (p.z < 0.3 || i % 2) return
      const makers = this.makers.map((maker, m) => ({ m, ...this.project(maker, t * SPIN) })).filter((f) => f.z > 0.2 && Math.hypot(f.x - p.x, f.y - p.y) > this.radius * 0.4)
      this.served.add(i)
      this.links.push({ patient: i, maker: makers.length && i % 3 ? makers[i % makers.length].m : -1, start: t - 5, life: 1000, offset: Math.abs(Math.sin(i)) })
    })
  }

  private get centre() {
    return { x: this.width / 2, y: this.height / 2 }
  }

  private resize() {
    const box = this.canvas.nativeElement.getBoundingClientRect(), ratio = devicePixelRatio || 1, canvas = this.canvas.nativeElement
    if (canvas.width != Math.round(box.width * ratio)) {
      canvas.width = Math.round(box.width * ratio)
      canvas.height = Math.round(box.height * ratio)
    }
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    this.width = box.width
    this.height = box.height
    this.radius = Math.min(this.width, this.height) * 0.41
    this.scale = this.radius / 150
  }

  private project(place: Place, spin: number): Point {
    const x = Math.cos(place.lat) * Math.sin(place.lon + spin), y = -Math.sin(place.lat), z = Math.cos(place.lat) * Math.cos(place.lon + spin)
    return { x: this.width / 2 + this.radius * x, y: this.height / 2 + this.radius * (y * Math.cos(TILT) - z * Math.sin(TILT)), z: y * Math.sin(TILT) + z * Math.cos(TILT) }
  }

  private bend(a: { x: number, y: number }, b: { x: number, y: number }) {
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, dx = mx - this.width / 2, dy = my - this.height / 2, d = Math.hypot(dx, dy) || 1
    return { x: mx + dx / d * this.radius * 0.18, y: my + dy / d * this.radius * 0.18 }
  }

  private along(a: { x: number, y: number }, q: { x: number, y: number }, b: { x: number, y: number }, u: number) {
    const v = 1 - u
    return {
      x: v * v * a.x + 2 * v * u * q.x + u * u * b.x,
      y: v * v * a.y + 2 * v * u * q.y + u * u * b.y,
      angle: Math.atan2(2 * v * (q.y - a.y) + 2 * u * (b.y - q.y), 2 * v * (q.x - a.x) + 2 * u * (b.x - q.x))
    }
  }

  private render(t: number) {
    this.resize()
    const c = this.ctx, k = this.scale, spin = t * SPIN, hub = this.centre, later: (() => void)[] = []
    let pulse = 0, ring = 1
    c.clearRect(0, 0, this.width, this.height)
    this.grid(spin)
    if (!this.still && t > this.next) {
      this.spawn(t, spin)
      this.next = t + 0.7 + Math.random() * 0.6
    }

    this.links = this.links.filter((link) => {
      const age = t - link.start
      if (age > link.life) {
        this.served.delete(link.patient)
        return false
      }
      const life = clamp(age, 0, 1) * (1 - clamp(age, link.life - 2, link.life))
      const p = this.project(this.patients[link.patient], spin)
      if (p.z > 0) for (let n = 0; n < 3; n++) this.streak(hub, this.bend(hub, p), p, ((age * 0.4 + link.offset + n / 3) % 1) * 1.4, 0.4, BLUE, 1.8 * k, 0.75 * life * Math.min(1, p.z * 3))
      if (link.maker >= 0) {
        const f = this.project(this.makers[link.maker], spin)
        if (f.z > 0) for (let n = 0; n < 3; n++) this.streak(f, this.bend(f, hub), hub, ((age * 0.4 + link.offset + n / 3 + 0.15) % 1) * 1.4, 0.4, BLUE, 1.8 * k, 0.75 * life * Math.min(1, f.z * 3))
      }
      return true
    })

    this.makers.forEach((maker) => this.node(this.project(maker, spin), GREEN))
    this.patients.forEach((patient) => this.node(this.project(patient, spin), BLUE))

    this.jobs = this.jobs.filter((job) => {
      const u = t - job.start
      if (u > 5.4) {
        this.busy.delete(job.patient)
        return false
      }
      const p = this.project(this.patients[job.patient], spin)
      if (u < 0.9) this.ripple(p, 8 + 16 * clamp(u, 0, 0.9), 1 - clamp(u, 0, 0.9))
      if (u > 0.3 && u < 1.7) this.streak(p, this.bend(p, hub), hub, ease(clamp(u, 0.3, 1.4)) * 1.3, 0.35, BLUE, 2 * k, 0.9)
      if (u > 1.4 && u < 2.4) pulse = Math.max(pulse, Math.sin(clamp(u, 1.4, 2.4) * Math.PI))
      if (!job.made) {
        job.candidates.forEach((m, n) => {
          const f = this.project(this.makers[m], spin), chosen = m == job.maker
          if (f.z <= 0) return
          if (u > 1.4 && u < 2.6) this.streak(hub, this.bend(hub, f), f, ease(clamp(u, 1.4 + n * 0.12, 2.3)) * 1.3, 0.35, chosen ? BLUE : PALE, 2 * k, chosen ? 0.9 : 0.8)
          if (chosen && u >= 2.4 && u < 3.4) {
            const q = this.bend(f, hub), r = ease(clamp(u, 2.4, 3.3)), d = this.along(f, q, hub, r)
            this.streak(f, q, hub, r, 0.35, BLUE, 2 * k, 0.85)
            later.push(() => this.capsule(d.x, d.y, d.angle, 1.1 * k, 1))
          }
        })
      } else if (u > 1.6 && u < 3.4) {
        ring = ease(clamp(u, 1.6, 2.6))
        const r = ease(clamp(u, 2.5, 3.2))
        if (u > 2.5) later.push(() => this.capsule(hub.x, hub.y, 0, 1.25 * k * r, r))
      }
      if (u >= 3.3 && u < 4.5) {
        const q = this.bend(hub, p), r = ease(clamp(u, 3.4, 4.5)), d = this.along(hub, q, p, r)
        this.streak(hub, q, p, r, 0.3, BLUE, 2 * k, 0.8)
        later.push(() => this.capsule(d.x, d.y, d.angle, 1.1 * k, 1))
      }
      if (u >= 4.5 && !this.served.has(job.patient)) {
        this.served.add(job.patient)
        this.links.push({ patient: job.patient, maker: job.maker, start: t, life: 22 + Math.random() * 12, offset: Math.random() })
      }
      if (u >= 4.5) this.ripple(p, 9 + 10 * clamp(u, 4.5, 5.4), 1 - clamp(u, 4.5, 5.4))
      if (u > 3.2 && u < 3.6) pulse = Math.max(pulse, Math.sin(clamp(u, 3.2, 3.6) * Math.PI))
      return true
    })

    this.hub(ring, pulse)
    later.forEach((draw) => draw())
  }

  private spawn(t: number, spin: number) {
    const open = this.patients.map((patient, i) => ({ i, ...this.project(patient, spin) }))
      .filter((p) => p.z > 0.3 && Math.hypot(p.x - this.width / 2, p.y - this.height / 2) > this.radius * 0.3 && !this.busy.has(p.i) && !this.served.has(p.i))
    if (!open.length) return
    const p = open[Math.floor(Math.random() * open.length)]
    const makers = this.makers.map((maker, m) => ({ m, ...this.project(maker, spin) }))
      .filter((f) => f.z > 0.25 && Math.hypot(f.x - p.x, f.y - p.y) > this.radius * 0.5)
      .sort(() => Math.random() - 0.5).slice(0, 3)
    const made = !makers.length || Math.random() < 0.28
    this.busy.add(p.i)
    this.jobs.push({ start: t, patient: p.i, maker: made ? -1 : makers[0].m, candidates: makers.map((f) => f.m), made })
  }

  private grid(spin: number) {
    const c = this.ctx, k = this.scale
    c.lineWidth = 9 * k
    c.strokeStyle = GREEN
    c.beginPath()
    c.arc(this.width / 2, this.height / 2, this.radius + 9 * k, 0, 2 * Math.PI)
    c.stroke()
    c.lineWidth = 1
    c.strokeStyle = PALE
    const line = (points: Point[]) => {
      c.beginPath()
      let drawing = false
      for (const p of points) {
        if (p.z > 0) drawing ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)
        drawing = p.z > 0
      }
      c.stroke()
    }
    const points = (lat: (i: number) => number, lon: (i: number) => number, n: number) => Array.from({ length: n }, (_, i) => this.project({ lat: lat(i) * DEGREE, lon: lon(i) * DEGREE }, spin))
    for (let lon = 0; lon < 360; lon += 30) line(points((i) => i * 5 - 90, () => lon, 37))
    for (const lat of [-60, -30, 0, 30, 60]) line(points(() => lat, (i) => i * 5, 73))
  }

  private node(p: Point, color: string) {
    if (p.z <= 0) return
    const c = this.ctx
    c.globalAlpha = Math.min(1, p.z * 3)
    c.fillStyle = color
    c.beginPath()
    c.arc(p.x, p.y, 5 * this.scale, 0, 2 * Math.PI)
    c.fill()
    c.globalAlpha = 1
  }

  private ripple(p: Point, size: number, alpha: number) {
    if (p.z <= 0) return
    const c = this.ctx
    c.globalAlpha = alpha
    c.strokeStyle = BLUE
    c.lineWidth = 2
    c.beginPath()
    c.arc(p.x, p.y, size * this.scale, 0, 2 * Math.PI)
    c.stroke()
    c.globalAlpha = 1
  }

  private streak(a: { x: number, y: number }, q: { x: number, y: number }, b: { x: number, y: number }, head: number, length: number, color: string, width: number, alpha: number) {
    if (alpha <= 0) return
    const c = this.ctx, steps = 14
    c.strokeStyle = color
    c.fillStyle = color
    c.lineCap = 'round'
    let previous: { x: number, y: number } | null = null
    for (let i = 0; i <= steps; i++) {
      const u = head - length * (1 - i / steps)
      if (u < 0 || u > 1) {
        previous = null
        continue
      }
      const p = this.along(a, q, b, u)
      if (previous) {
        c.globalAlpha = alpha * i / steps
        c.lineWidth = width * (0.3 + 0.7 * i / steps)
        c.beginPath()
        c.moveTo(previous.x, previous.y)
        c.lineTo(p.x, p.y)
        c.stroke()
      }
      previous = p
    }
    if (head >= 0 && head <= 1) {
      const p = this.along(a, q, b, head)
      c.globalAlpha = alpha
      c.beginPath()
      c.arc(p.x, p.y, width * 0.9, 0, 2 * Math.PI)
      c.fill()
    }
    c.globalAlpha = 1
  }

  private capsule(x: number, y: number, angle: number, size: number, alpha: number) {
    const c = this.ctx
    c.save()
    c.globalAlpha = alpha
    c.translate(x, y)
    c.rotate(angle)
    c.scale(size, size)
    c.fillStyle = BLUE
    c.beginPath()
    c.moveTo(0, -4.5)
    c.lineTo(-5, -4.5)
    c.arc(-5, 0, 4.5, -Math.PI / 2, Math.PI / 2, true)
    c.lineTo(0, 4.5)
    c.fill()
    c.fillStyle = GREEN
    c.beginPath()
    c.moveTo(0, -4.5)
    c.lineTo(5, -4.5)
    c.arc(5, 0, 4.5, -Math.PI / 2, Math.PI / 2)
    c.lineTo(0, 4.5)
    c.fill()
    c.restore()
  }

  private hub(progress: number, pulse: number) {
    const c = this.ctx, k = this.scale
    c.save()
    c.translate(this.width / 2, this.height / 2)
    c.fillStyle = BACKGROUND
    c.beginPath()
    c.arc(0, 0, 26 * k, 0, 2 * Math.PI)
    c.fill()
    c.scale(0.62 * k * (1 + 0.08 * pulse), 0.62 * k * (1 + 0.08 * pulse))
    c.strokeStyle = BLUE
    c.lineWidth = 9
    c.beginPath()
    c.arc(0, 0, 29.5, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, progress * 1.15))
    c.stroke()
    c.restore()
  }
}
