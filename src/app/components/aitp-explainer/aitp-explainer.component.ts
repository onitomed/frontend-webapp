import { ChangeDetectorRef, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

interface LoopAnim {
  loop: number
  starts: number[]
  steps: [string, number][]
  time(): number
  play(): void
  pause(): void
  render(t: number): void
}

@Component({
    selector: 'app-aitp-explainer',
    templateUrl: './aitp-explainer.component.html',
    styleUrls: ['./aitp-explainer.component.css'],
    standalone: false
})
export class AitpExplainerComponent implements OnDestroy {
  @ViewChild('body') body!: ElementRef<HTMLElement>
  @ViewChild('frame') frame!: ElementRef<HTMLIFrameElement>
  refs = [
    { label: 'Soumya Raychaudhuri at Boston\'s Broad Institute', url: 'https://www.broadinstitute.org/bios/soumya-raychaudhuri' },
    { label: 'RA Atlas CITEseq repository', url: 'https://github.com/Immunogenomics/RA_Atlas_CITEseq/' },
    { label: 'Immunogenomics Cell-Gene Cluster', url: 'https://immunogenomics.io/ampra2/' }
  ]
  open = false
  src?: SafeResourceUrl
  starts: number[] = []
  step = -1
  progress = 0
  private timer?: ReturnType<typeof setInterval>

  constructor(private changeDetector: ChangeDetectorRef, private sanitizer: DomSanitizer) { }

  get anim(): LoopAnim | undefined {
    const canvas = this.frame?.nativeElement.contentDocument?.querySelector('canvas') as (HTMLCanvasElement & { loopAnim?: LoopAnim }) | null
    return canvas?.loopAnim
  }

  toggle() {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!this.open) {
      this.src ??= this.sanitizer.bypassSecurityTrustResourceUrl('assets/aitp/index.html')
      this.open = true
      this.changeDetector.detectChanges()
      const body = this.body.nativeElement
      const centre = () => {
        const box = this.frame.nativeElement.getBoundingClientRect(), off = box.top + box.height / 2 - innerHeight / 2
        if (Math.abs(off) > 2) window.scrollTo({ top: scrollY + off, behavior: still ? 'auto' : 'smooth' })
      }
      centre()
      if (!still) body.animate([{ height: 0, opacity: 0 }, { height: body.offsetHeight + 'px', opacity: 1 }], { duration: 300, easing: 'ease-out' }).addEventListener('finish', centre)
      this.anim?.play()
      this.timer = setInterval(() => this.sync(), 200)
      return
    }
    clearInterval(this.timer)
    this.anim?.pause()
    if (still) {
      this.open = false
      return
    }
    const body = this.body.nativeElement
    body.animate([{ height: body.offsetHeight + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 250, easing: 'ease-in' }).addEventListener('finish', () => this.open = false)
  }

  loaded() {
    if (!this.open) this.anim?.pause()
  }

  sync() {
    const anim = this.anim
    if (!anim) return
    this.starts = anim.starts
    const time = anim.time() % anim.loop
    this.step = this.starts.filter(start => start <= time).length - 1
    this.progress = Math.min((time - this.starts[this.step]) / anim.steps[this.step][1], 1)
  }

  go(step: number) {
    const anim = this.anim
    if (!anim) return
    anim.render(this.starts[step] + 0.05)
    anim.play()
    this.sync()
  }

  ngOnDestroy() {
    clearInterval(this.timer)
  }
}
