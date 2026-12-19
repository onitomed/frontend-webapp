import { Component, OnDestroy, ViewEncapsulation } from '@angular/core';

const EASE = 'cubic-bezier(0.2, 0, 0, 1)'
const CELL: Record<string, string> = { endo: '#002240', fib: '#7ed958', my: '#0061e0', t: '#d9534f', b: '#f5c33b', nk: '#b9d3f6' }
const COLORS = Object.values(CELL)
const MARKS = [170, 320, 470]
const SPOTS = [[0, 0], [-11, -9], [11, -9], [-11, 9], [11, 9], [0, -17], [0, 17]]
const MIX = [['t', 'b', 't', 'b', 't', 'b', 'my'], ['fib', 'fib', 'fib', 'my', 'fib', 'fib', 'endo'], ['my', 'my', 'my', 't', 'my', 'endo', 'my']]
const COUNTS = [100, 36, 340, 780, 796, 58]

interface Label { t: string, x: number, y: number, d: number, c?: string, hit?: number }
interface Scene { text: string, ms: number, labels: Label[], link?: string[] }

@Component({
    selector: 'app-aitp-explainer',
    templateUrl: './aitp-explainer.component.html',
    styleUrls: ['./aitp-explainer.component.css'],
    standalone: false,
    encapsulation: ViewEncapsulation.None
})
export class AitpExplainerComponent implements OnDestroy {
  scenes: Scene[] = [
    { text: 'Rheumatoid arthritis (RA) is a heterogeneous autoimmune disease', ms: 5000, labels: MARKS.map((x, i) => ({ t: 'Patient ' + (i + 1), x, y: 262, d: 0.4 + i * 0.4 })) },
    { text: 'The same drug works for some patients and fails for others.', ms: 6000, labels: [] },
    { text: 'Each patient has different dysregulated immune cells, known as disease heterogeneity.', ms: 6500, labels: ['T and B cells', 'Fibroblasts', 'Myeloid cells'].map((t, i) => ({ t, x: MARKS[i], y: 262, d: 1.6 })) },
    { text: 'Traditional diagnosis cannot easily tell which immune cells are dysregulated.', ms: 5500, labels: [] },
    { text: 'A synovium biopsy is sequenced cell by cell with single-cell RNA sequencing (scRNA-seq).', ms: 7000, labels: [{ t: 'Biopsy', x: 120, y: 262, d: 0.2 }, { t: 'Gene activity in each cell', x: 400, y: 330, d: 2 }] },
    { text: 'The AITP machine learning model identifies the type of every cell.', ms: 7000, labels: [{ t: 'AITP', x: 320, y: 262, d: 1.6, c: 'big' }, { t: 'Cell types', x: 530, y: 262, d: 3.4 }] },
    { text: 'Counting each cell type reveals the cell-type abundance phenotype (CTAP).', ms: 7000, labels: [{ t: 'CTAP: T cell + B cell', x: 320, y: 320, d: 3 }] },
    { text: 'RA drugs target specific causes of inflammation: TNF-α, IL-6 or B cells.', ms: 7000, labels: ['TNF-α', 'IL-6', 'B cells'].map((t, i) => ({ t, x: 480, y: 130 + i * 70, d: 0.4 + i * 0.2, c: 'chip', hit: i == 2 ? 2.6 : undefined })) },
    { text: 'AITP matches the CTAP to one of 14 US FDA-approved RA drugs.', ms: 7000, labels: [{ t: '14 FDA-approved RA drugs', x: 320, y: 95, d: 0.3 }, { t: 'Rituximab', x: 320, y: 300, d: 3.2, c: 'big' }] },
    { text: 'Every step follows transparent, explainable rules', ms: 5500, labels: ['Cells', 'CTAP', 'B cells', 'Rituximab'].map((t, i) => ({ t, x: [90, 235, 380, 550][i], y: 235, d: 0.3 + i * 0.9 })) },
    { text: '', link: ['Based on research by ', 'Soumya Raychaudhuri', ' at Broad Institute of MIT and Harvard, Boston.'], ms: 6000, labels: [{ t: 'AITP', x: 320, y: 290, d: 1.4, c: 'big' }] }
  ]
  marks = MARKS
  patients = MIX.map((mix, p) => mix.map((cell, i) => ({ x: MARKS[p] + SPOTS[i][0], y: 190 + SPOTS[i][1], color: CELL[cell], d: 0.3 + p * 0.4 + i * 0.08 })))
  bits = [60, 44, 72, 52, 66, 40, 58].flatMap((width, row) => [
    { x: 280, w: 0, color: COLORS[row % 6] },
    { x: 296, w: width, color: CELL['endo'] },
    { x: 304 + width, w: 46 - width / 3, color: CELL['my'] },
    { x: 358 + width * 2 / 3, w: 12, color: CELL['nk'] }
  ].map(bit => ({ ...bit, y: 92 + row * 32 }))).map((bit, k) => ({ ...bit, style: `--x: ${120 - bit.x}px; --y: ${200 - bit.y}px; animation: ${this.a('fly', 0.9, 0.4 + k * 0.05)}` }))
  sorted = COLORS.flatMap((color, i) => [0, 1, 2, 3].map(j => ({ x: 470 + i * 24, y: 156 + j * 22, color, d: 2.6 + i * 0.15 + j * 0.05 })))
  donut = this.segments(80)
  small = this.segments(55)
  capsules = Array.from({ length: 14 }, (_, i) => ({ x: 120 + (i % 7) * 60, y: i < 7 ? 150 : 195, d: 0.4 + i * 0.05 }))
  chain = [90, 235, 380, 550]

  scene = -1
  key = 0
  playing = false
  ended = false
  private timer?: ReturnType<typeof setTimeout>
  private started = 0
  private left = 0

  get current(): Scene | undefined {
    return this.scenes[this.scene]
  }

  a(name: string, seconds: number, delay: number, fill = 'both'): string {
    return `x-${name} ${seconds}s ${delay}s ${EASE} ${fill}`
  }

  segments(radius: number) {
    const total = COUNTS.reduce((sum, count) => sum + count, 0)
    const circumference = 2 * Math.PI * radius
    let offset = 0
    return COUNTS.map((count, i) => {
      const length = count / total * circumference
      const segment = { color: COLORS[i], dash: `${Math.max(length - 1.2, 0.01)} ${circumference}`, offset: -offset, hi: i == 3 || i == 4 }
      offset += length
      return segment
    })
  }

  toggle() {
    if (this.playing) this.pause()
    else if (this.scene < 0 || this.ended) this.go(0)
    else this.resume()
  }

  go(scene: number) {
    this.scene = scene
    this.key++
    this.ended = false
    this.left = this.scenes[scene].ms
    this.resume()
  }

  resume() {
    this.playing = true
    this.started = Date.now()
    clearTimeout(this.timer)
    this.timer = setTimeout(() => this.next(), this.left)
  }

  pause() {
    this.playing = false
    clearTimeout(this.timer)
    this.left -= Date.now() - this.started
  }

  next() {
    if (this.scene < this.scenes.length - 1) return this.go(this.scene + 1)
    this.playing = false
    this.ended = true
  }

  ngOnDestroy() {
    clearTimeout(this.timer)
  }
}
