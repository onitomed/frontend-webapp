import { Component, ElementRef, ViewChild } from '@angular/core';
import { Title } from '@angular/platform-browser';

const CELL_TYPES = [
  { name: 'Endothelial', plural: 'Endothelial cells', color: '#002240' },
  { name: 'Fibroblast', plural: 'Fibroblasts', color: '#7ed958' },
  { name: 'Myeloid', plural: 'Myeloid cells', color: '#0061e0' },
  { name: 'T cell', plural: 'T cells', color: '#d9534f' },
  { name: 'B cell', plural: 'B cells', color: '#f5c33b' },
  { name: 'Natural Killer cell', plural: 'Natural killer cells', color: '#b9d3f6' }
]
const RADIUS = 40
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

@Component({
    selector: 'app-aitp',
    templateUrl: './aitp.component.html',
    styleUrls: ['./aitp.component.css'],
    standalone: false
})
export class AitpComponent {
  @ViewChild('about') about!: ElementRef<HTMLDetailsElement>
  patients = [
    { name: 'Healthy patient 1', healthy: true, counts: [377, 486, 110, 53, 20, 15], ctap: [] as string[], drug: 'None', how: '' },
    { name: 'RA patient 1', healthy: false, counts: [100, 36, 340, 780, 796, 58], ctap: ['T cell', 'B cell'], drug: 'Rituximab', how: 'Targets B cells through CD20' },
    { name: 'RA patient 2', healthy: false, counts: [107, 586, 123, 114, 118, 22], ctap: ['Fibroblast'], drug: 'Sarilumab', how: 'Blocks the IL-6 receptor to block fibroblast expansion' }
  ]
  patient = this.patients[0]
  total = 0
  cells: { name: string, color: string, count: number, percent: number, highlight: boolean, dash: string, offset: number }[] = []
  share = 0
  ctapCells = ''

  constructor(private titleService: Title) {
    this.titleService.setTitle("Autoimmune disease treatment planner - ONITO");
    this.select(this.patient)
  }

  select(patient: typeof this.patients[0]) {
    this.patient = patient
    this.total = patient.counts.reduce((sum, count) => sum + count, 0)
    let offset = 0
    this.cells = CELL_TYPES.map((type, i) => {
      const count = patient.counts[i]
      const length = count / this.total * CIRCUMFERENCE
      const cell = {
        name: type.name,
        color: type.color,
        count,
        percent: count / this.total * 100,
        highlight: patient.ctap.includes(type.name),
        dash: `${Math.max(length - 0.8, 0.01)} ${CIRCUMFERENCE}`,
        offset: -offset
      }
      offset += length
      return cell
    })
    this.share = Math.round(this.cells.filter(cell => cell.highlight).reduce((sum, cell) => sum + cell.percent, 0))
    this.ctapCells = CELL_TYPES.filter(type => patient.ctap.includes(type.name)).map(type => type.plural).join(' and ')
  }

  toggleAbout(event: Event) {
    event.preventDefault()
    const details = this.about.nativeElement
    const body = details.querySelector('.about') as HTMLElement
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!details.open) {
      details.open = true
      if (!still) body.animate([{ height: 0, opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 300, easing: 'ease-out' })
    } else if (still) {
      details.open = false
    } else {
      body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 250, easing: 'ease-in' }).onfinish = () => details.open = false
    }
  }
}
