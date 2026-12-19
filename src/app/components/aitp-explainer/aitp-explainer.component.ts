import { Component, OnDestroy, ViewEncapsulation } from '@angular/core';

const EASE = 'cubic-bezier(0.2, 0, 0, 1)'
const CELL: Record<string, string> = { endo: '#002240', fib: '#7ed958', my: '#0061e0', t: '#d9534f', b: '#f5c33b', nk: '#b9d3f6' }
const COLORS = Object.values(CELL)
const SPOTS = [[0, 0], [-12, -10], [12, -10], [-12, 10], [12, 10], [0, -19], [0, 19]]
const MIX = [['t', 'b', 't', 'b', 't', 'b', 'my'], ['fib', 'fib', 'fib', 'my', 'fib', 'fib', 'endo'], ['my', 'my', 'my', 't', 'my', 'endo', 'my']]
const COUNTS = [100, 36, 340, 780, 796, 58]
const WIDTHS = [60, 44, 72, 52, 66, 40, 58]

const WIDE = {
  w: 640, h: 300,
  patients: [170, 320, 470], personY: 85, nameY: 150, sampleY: 200, sampleLabelY: 258, cells: ['T and B cells', 'Fibroblasts', 'Myeloid cells'],
  mark: [320, 130], endScale: 1.3, endLabelY: 240,
  biopsy: [120, 150], rows: [260, 50, 30], geneLabel: [400, 275],
  shrink: 'translate(20 40) scale(0.55)', foldTo: '300px, 40px', model: [320, 140], modelLabelY: 215, sorted: [470, 105, 24, 22], typesLabel: [530, 215],
  donut: [320, 140, 80], ctapLabel: [320, 262],
  small: [150, 150, 55], chips: [[480, 80], [480, 150], [480, 220]], wire: 'M214 150C330 150 330 220 430 220',
  drugsLabel: [320, 40], caps: [140, 60, 40, 95, 140], pick: '0, 95px', pickScale: 2.2, drug: [320, 255],
  chain: [[90, 130], [235, 130], [380, 130], [550, 130]], chainLine: 'M90 130H550', chainLabel: [0, 45], chainClass: ''
}

const TALL: typeof WIDE = {
  w: 360, h: 450,
  patients: [70, 180, 290], personY: 110, nameY: 175, sampleY: 235, sampleLabelY: 292, cells: ['T + B', 'Fibroblast', 'Myeloid'],
  mark: [180, 190], endScale: 1.6, endLabelY: 310,
  biopsy: [180, 90], rows: [90, 190, 24], geneLabel: [180, 385],
  shrink: 'translate(90 -55) scale(0.5)', foldTo: '0px, 270px', model: [180, 200], modelLabelY: 275, sorted: [120, 320, 24, 18], typesLabel: [180, 405],
  donut: [180, 190, 100], ctapLabel: [180, 345],
  small: [180, 120, 60], chips: [[70, 360], [180, 360], [290, 360]], wire: 'M180 188C180 270 290 260 290 340',
  drugsLabel: [180, 50], caps: [42, 46, 34, 100, 140], pick: '0, 120px', pickScale: 2, drug: [180, 300],
  chain: [[110, 90], [110, 170], [110, 250], [110, 330]], chainLine: 'M110 90V330', chainLabel: [40, 0], chainClass: 'start'
}

type Layout = typeof WIDE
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
  private narrow = matchMedia('(max-width: 768px)')
  private onResize = () => this.layout()
  L: Layout = WIDE
  scenes: Scene[] = []
  samples: { x: number, y: number, color: string, d: number }[][] = []
  biopsy: { x: number, y: number, color: string }[] = []
  bits: { x: number, y: number, w: number, color: string, style: string }[] = []
  sorted: { x: number, y: number, color: string, d: number }[] = []
  donut = this.segments(80)
  small = this.segments(55)
  capsules: { x: number, y: number, d: number }[] = []

  scene = -1
  key = 0
  playing = false
  ended = false
  private timer?: ReturnType<typeof setTimeout>
  private started = 0
  private left = 0

  constructor() {
    this.layout()
    this.narrow.addEventListener('change', this.onResize)
  }

  get current(): Scene | undefined {
    return this.scenes[this.scene]
  }

  get travel(): string {
    const [a, b, c] = this.L.patients
    return `--s: ${a - 60}px; --a: ${a}px; --b: ${b}px; --c: ${c}px; --y: ${this.L.personY - 50}px; animation: x-travel 5s 0.3s linear both`
  }

  layout() {
    const L = this.L = this.narrow.matches ? TALL : WIDE
    const [rx, ry, step] = L.rows
    this.samples = MIX.map((mix, p) => mix.map((cell, i) => ({ x: L.patients[p] + SPOTS[i][0], y: L.sampleY + SPOTS[i][1], color: CELL[cell], d: 0.3 + p * 0.4 + i * 0.08 })))
    this.biopsy = SPOTS.map(([x, y], i) => ({ x: L.biopsy[0] + x, y: L.biopsy[1] + y, color: COLORS[i % 6] }))
    this.bits = WIDTHS.flatMap((width, row) => [
      { x: rx, w: 0, color: COLORS[row % 6] },
      { x: rx + 16, w: width, color: CELL['endo'] },
      { x: rx + 24 + width, w: 46 - width / 3, color: CELL['my'] },
      { x: rx + 78 + width * 2 / 3, w: 12, color: CELL['nk'] }
    ].map(bit => ({ ...bit, y: ry + row * step }))).map((bit, k) => ({ ...bit, style: `--x: ${L.biopsy[0] - bit.x}px; --y: ${L.biopsy[1] - bit.y}px; animation: ${this.a('fly', 0.9, 0.4 + k * 0.05)}` }))
    const [sx, sy, dx, dy] = L.sorted
    this.sorted = COLORS.flatMap((color, i) => [0, 1, 2, 3].map(j => ({ x: sx + i * dx, y: sy + j * dy, color, d: 2.6 + i * 0.15 + j * 0.05 })))
    this.donut = this.segments(L.donut[2])
    this.small = this.segments(L.small[2])
    const [cx, cdx] = L.caps
    this.capsules = Array.from({ length: 14 }, (_, i) => ({ x: cx + (i % 7) * cdx, y: i < 7 ? L.caps[3] : L.caps[4], d: 0.4 + i * 0.05 }))
    const at = (point: number[], t: string, d: number, c?: string): Label => ({ t, x: point[0], y: point[1], d, c })
    this.scenes = [
      { text: 'Rheumatoid arthritis (RA) is a heterogeneous autoimmune disease', ms: 5000, labels: L.patients.map((x, i) => at([x, L.nameY], 'Patient ' + (i + 1), 0.6 + i * 0.4)) },
      { text: 'The same drug works for some patients and fails for others.', ms: 6000, labels: [] },
      { text: 'Each patient has different dysregulated immune cells, known as disease heterogeneity.', ms: 6500, labels: L.cells.map((t, i) => at([L.patients[i], L.sampleLabelY], t, 1.6)) },
      { text: 'Traditional diagnosis cannot easily tell which immune cells are dysregulated.', ms: 5500, labels: [] },
      { text: 'A synovium biopsy is sequenced cell by cell with single-cell RNA sequencing (scRNA-seq).', ms: 7000, labels: [at([L.biopsy[0], L.biopsy[1] + 58], 'Biopsy', 0.2), at(L.geneLabel, 'Gene activity in each cell', 2)] },
      { text: 'The AITP machine learning model identifies the type of every cell.', ms: 7000, labels: [at([L.model[0], L.modelLabelY], 'AITP', 1.6, 'big'), at(L.typesLabel, 'Cell types', 3.4)] },
      { text: 'Counting each cell type reveals the cell-type abundance phenotype (CTAP).', ms: 7000, labels: [at(L.ctapLabel, 'CTAP: T cell + B cell', 3)] },
      { text: 'RA drugs target specific causes of inflammation: TNF-α, IL-6 or B cells.', ms: 7000, labels: ['TNF-α', 'IL-6', 'B cells'].map((t, i) => ({ ...at(L.chips[i], t, 0.4 + i * 0.2, 'chip'), hit: i == 2 ? 2.6 : undefined })) },
      { text: 'AITP matches the CTAP to one of 14 US FDA-approved RA drugs.', ms: 7000, labels: [at(L.drugsLabel, '14 FDA-approved RA drugs', 0.3), at(L.drug, 'Rituximab', 3.2, 'big')] },
      { text: 'Every step follows transparent, explainable rules', ms: 5500, labels: ['Cells', 'CTAP', 'B cells', 'Rituximab'].map((t, i) => at([L.chain[i][0] + L.chainLabel[0], L.chain[i][1] + L.chainLabel[1]], t, 0.5 + i * 0.9, L.chainClass)) },
      { text: '', link: ['Based on research by ', 'Soumya Raychaudhuri', ' at Broad Institute of MIT and Harvard, Boston.'], ms: 6000, labels: [at([L.mark[0], L.endLabelY], 'AITP', 1.4, 'big')] }
    ]
    this.key++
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
    this.narrow.removeEventListener('change', this.onResize)
  }
}
