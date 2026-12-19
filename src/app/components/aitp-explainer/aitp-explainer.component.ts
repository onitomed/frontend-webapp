import { ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { AITP_STEPS } from './aitp-steps';

@Component({
    selector: 'app-aitp-explainer',
    templateUrl: './aitp-explainer.component.html',
    styleUrls: ['./aitp-explainer.component.css'],
    standalone: false
})
export class AitpExplainerComponent implements OnDestroy {
  @ViewChild('body') body!: ElementRef<HTMLElement>
  @ViewChild('video') video!: ElementRef<HTMLVideoElement>
  steps = AITP_STEPS
  refs = [
    { label: 'Soumya Raychaudhuri, Broad Institute of MIT and Harvard', url: 'https://www.broadinstitute.org/bios/soumya-raychaudhuri' },
    { label: 'RA Atlas CITEseq repository', url: 'https://github.com/Immunogenomics/RA_Atlas_CITEseq/' },
    { label: 'Immunogenomics Cell-Gene Cluster', url: 'https://immunogenomics.io/ampra2/' }
  ]
  starts = AITP_STEPS.map((_, i) => AITP_STEPS.slice(0, i).reduce((sum, step) => sum + step.seconds, 0))
  open = false
  step = -1
  progress = 0
  private narrow = matchMedia('(max-width: 768px)')
  tall = this.narrow.matches
  private resume?: number
  private onResize = () => {
    this.resume = this.video.nativeElement.currentTime
    this.tall = this.narrow.matches
  }

  constructor(private changeDetector: ChangeDetectorRef) {
    this.narrow.addEventListener('change', this.onResize)
  }

  get name(): string {
    return 'assets/aitp/aitp-' + (this.tall ? 'phone' : 'wide')
  }

  get caption(): string {
    return this.steps[this.step]?.text ?? ''
  }

  toggle() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const video = this.video.nativeElement
    if (!this.open) {
      this.open = true
      this.changeDetector.detectChanges()
      const body = this.body.nativeElement
      const box = video.getBoundingClientRect()
      window.scrollTo({ top: scrollY + box.top + box.height / 2 - innerHeight / 2, behavior: still ? 'auto' : 'smooth' })
      if (!still) body.animate([{ height: 0, opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 300, easing: 'ease-out' })
      video.play()
      return
    }
    const done = () => {
      this.open = false
      video.pause()
    }
    if (still) return done()
    const body = this.body.nativeElement
    body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 250, easing: 'ease-in' }).addEventListener('finish', done)
  }

  go(step: number) {
    const video = this.video.nativeElement
    const time = this.starts[step] + 0.05
    this.step = step
    this.progress = 0
    if (video.readyState) video.currentTime = time
    else this.resume = time
    video.play()
  }

  sync() {
    const time = this.video.nativeElement.currentTime
    this.step = this.starts.filter(start => start <= time + 0.05).length - 1
    this.progress = Math.min((time - this.starts[this.step]) / this.steps[this.step].seconds, 1)
  }

  restore() {
    if (this.resume === undefined) return
    const video = this.video.nativeElement
    video.currentTime = this.resume
    this.resume = undefined
    if (this.open) video.play()
  }

  ngOnDestroy() {
    this.narrow.removeEventListener('change', this.onResize)
  }
}
