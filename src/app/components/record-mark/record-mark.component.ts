import { Component, OnDestroy } from '@angular/core';

@Component({
    selector: 'app-record-mark',
    templateUrl: './record-mark.component.html',
    styleUrls: ['./record-mark.component.css'],
    standalone: false
})
export class RecordMarkComponent implements OnDestroy {
  runs = [0]
  timer = setInterval(() => this.runs = [this.runs[0] + 1], 7000)

  bits = [70, 58, 84, 50, 76].flatMap((width, row) => [
    { x: 74, w: 0, color: 'secondary' },
    { x: 86, w: width, color: 'dark' },
    { x: 192, w: 40 - row * 4, color: 'primary' },
    { x: 238, w: 12, color: 'pale' }
  ].map(bit => ({ ...bit, y: 40 + row * 18 }))).map((bit, k) => ({
    ...bit,
    style: `--x: ${(k * 73) % 220 - 110}px; --y: ${(k * 47) % 120 - 60}px; --r: ${(k * 37) % 90 - 45}deg; animation-delay: ${0.2 + k * 0.05}s`
  }))

  ngOnDestroy() {
    clearInterval(this.timer)
  }
}
