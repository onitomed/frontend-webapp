import { Component, Input } from '@angular/core';

const STATUSES = ['booked', 'in_transit', 'digitizing', 'completed']

@Component({
    selector: 'app-journey',
    templateUrl: './journey.component.html',
    styleUrls: ['./journey.component.css'],
    standalone: false
})
export class JourneyComponent {
  @Input() status = 'booked'
  steps = ['Booked', 'In transit', 'Digitizing', 'Completed']

  get current(): number {
    return STATUSES.indexOf(this.status)
  }
}
