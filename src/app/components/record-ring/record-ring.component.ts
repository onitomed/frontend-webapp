import { Component, Input } from '@angular/core';

const RADIUS = 26.5

@Component({
    selector: 'app-record-ring',
    templateUrl: './record-ring.component.html',
    styleUrls: ['./record-ring.component.css'],
    standalone: false
})
export class RecordRingComponent {
  @Input() name = ''
  @Input() pages?: number
  circumference = 2 * Math.PI * RADIUS

  get initials(): string {
    return this.name.split(' ').map((word) => word.charAt(0)).join('').slice(0, 2).toUpperCase()
  }

  // Grows quickly for the first reports and slows down for long records. Unknown size shows a full ring.
  get fill(): number {
    if (this.pages == null) {
      return 1
    }
    return Math.max(this.pages / (this.pages + 80), 0.04)
  }
}
