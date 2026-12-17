import { Component, Input } from '@angular/core';

// Proportions of the ONITO logo: green ring, blue ring touching it, transparent centre.
const BLUE_RADIUS = 31.35

@Component({
    selector: 'app-onito-mark',
    templateUrl: './onito-mark.component.html',
    styleUrls: ['./onito-mark.component.css'],
    standalone: false
})
export class OnitoMarkComponent {
  @Input() progress = 1
  @Input() initials = ''
  circumference = 2 * Math.PI * BLUE_RADIUS
}
