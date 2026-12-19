import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { AITP_STEPS } from './aitp-steps';

@Component({
    selector: 'app-aitp-explainer',
    templateUrl: './aitp-explainer.component.html',
    styleUrls: ['./aitp-explainer.component.css'],
    standalone: false
})
export class AitpExplainerComponent implements OnDestroy {
  @ViewChild('video') video!: ElementRef<HTMLVideoElement>
  steps = AITP_STEPS
  starts = AITP_STEPS.map((_, i) => AITP_STEPS.slice(0, i).reduce((sum, step) => sum + step.seconds, 0))
  step = -1
  playing = false
  ended = false
  private narrow = matchMedia('(max-width: 768px)')
  tall = this.narrow.matches
  private resume?: { time: number, play: boolean }
  private onResize = () => {
    const video = this.video.nativeElement
    this.resume = { time: video.currentTime, play: !video.paused }
    this.tall = this.narrow.matches
  }

  constructor() {
    this.narrow.addEventListener('change', this.onResize)
  }

  get name(): string {
    return 'assets/aitp/aitp-' + (this.tall ? 'phone' : 'wide')
  }

  get caption(): string[] {
    const step = this.steps[this.step]
    if (!step) return []
    if (!step.link) return [step.text]
    const [before, after] = step.text.split(step.link.text)
    return [before, step.link.text, after]
  }

  toggle() {
    const video = this.video.nativeElement
    if (video.paused) video.play()
    else video.pause()
  }

  go(step: number) {
    const video = this.video.nativeElement
    const time = this.starts[step] + 0.05
    this.step = step
    if (video.readyState) {
      video.currentTime = time
      video.play()
    } else {
      this.resume = { time, play: true }
      video.load()
    }
  }

  sync() {
    const time = this.video.nativeElement.currentTime
    this.step = this.starts.filter(start => start <= time + 0.05).length - 1
  }

  restore() {
    if (!this.resume) return
    const video = this.video.nativeElement
    video.currentTime = this.resume.time
    if (this.resume.play) video.play()
    this.resume = undefined
  }

  ngOnDestroy() {
    this.narrow.removeEventListener('change', this.onResize)
  }
}
