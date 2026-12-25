import { ChangeDetectorRef, Component, OnDestroy, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, timer } from 'rxjs';
import { INFO_CATEGORIES, InfoCategory, PatientInfo, PatientInfoItem, SEXES, Sex } from 'src/app/models/PatientInfo';
import { PatientInfoService } from 'src/app/services/patient-info.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';
import { MIN_LOADING_MS } from 'src/app/helpers/loading';

interface Draft {
  id?: string
  category: InfoCategory
  name: string
}

@Component({
    selector: 'app-patient-info',
    templateUrl: './patient-info.component.html',
    styleUrls: ['./patient-info.component.css'],
    standalone: false
})
export class PatientInfoComponent implements OnInit, OnDestroy {
  info?: PatientInfo
  adding = false
  loadError = false
  name = ''
  categories = INFO_CATEGORIES
  kinds: Record<InfoCategory, string> = { allergy: 'allergy', reaction: 'drug reaction', medical: 'note' }
  sexes = SEXES
  months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  years = Array.from({ length: new Date().getFullYear() - 1899 }, (_, i) => new Date().getFullYear() - i)
  day: number | null = null
  month: number | null = null
  year: number | null = null
  sex: Sex | null = null
  savingBasics = false
  saved?: 'basics' | InfoCategory
  private savedTimer?: ReturnType<typeof setTimeout>
  basicsError = ''
  draft?: Draft
  savingDraft = false
  deleting?: PatientInfoItem
  error = ''
  private keepVisible = () => this.keepDraftVisible()

  constructor(private changeDetector: ChangeDetectorRef, private patientInfoService: PatientInfoService, private profileCache: ProfileCacheService, private route: ActivatedRoute, private titleService: Title) {
    this.titleService.setTitle("Medical Information - ONITO");
  }

  ngOnInit(): void {
    window.visualViewport?.addEventListener('resize', this.keepVisible)
    const add = this.route.snapshot.queryParamMap.get('add')
    const category = this.categories.find((option) => option.value == add)
    this.adding = !!category
    forkJoin([this.patientInfoService.getInfo(), timer(MIN_LOADING_MS)]).subscribe({
      next: ([info]) => {
        this.setInfo(info)
        if (category) this.startAdd(category.value)
        const item = this.route.snapshot.queryParamMap.get('item')
        if (item && info.items.some((other) => other._id == item)) this.showItem(item)
      },
      error: () => this.loadError = true
    })
    this.profileCache.getUser().subscribe((user) => {
      this.profileCache.getPatients().subscribe((patients) => {
        this.name = (patients.find((patient) => patient.id == user.patientId) ?? patients[0])?.name ?? ''
      })
    })
  }

  setInfo(info: PatientInfo) {
    this.info = info
    const [year, month, day] = info.dateOfBirth ? info.dateOfBirth.slice(0, 10).split('-').map(Number) : [null, null, null]
    this.year = year
    this.month = month
    this.day = day
    this.sex = info.sex
  }

  get days(): number[] {
    const count = this.month ? new Date(this.year ?? 2000, this.month, 0).getDate() : 31
    return Array.from({ length: count }, (_, i) => i + 1)
  }

  clampDay() {
    if (this.day && this.day > this.days.length) this.day = this.days.length
  }

  get dateOfBirth(): string {
    if (!this.day || !this.month || !this.year) return ''
    return `${this.year}-${String(this.month).padStart(2, '0')}-${String(this.day).padStart(2, '0')}`
  }

  get dobValid(): boolean {
    const parts = [this.day, this.month, this.year].filter((part) => part != null).length
    if (parts == 0) return true
    return parts == 3 && this.dateOfBirth <= new Date().toLocaleDateString('en-CA')
  }

  get basicsChanged(): boolean {
    return this.dateOfBirth != (this.info?.dateOfBirth?.slice(0, 10) ?? '') || this.sex != this.info?.sex
  }

  saveBasics() {
    this.savingBasics = true
    this.basicsError = ''
    this.patientInfoService.updateBasics(this.dateOfBirth || null, this.sex).subscribe({
      next: (info) => {
        this.setInfo({ ...info, items: this.info?.items ?? info.items })
        this.savingBasics = false
        this.showSaved('basics')
      },
      error: (e) => {
        this.basicsError = e.error?.message ?? 'Could not save'
        this.savingBasics = false
      }
    })
  }

  showSaved(key: 'basics' | InfoCategory) {
    clearTimeout(this.savedTimer)
    this.saved = undefined
    setTimeout(() => {
      this.saved = key
      this.savedTimer = setTimeout(() => this.saved = undefined, 5000)
    })
  }

  showItem(id: string) {
    setTimeout(() => document.getElementById('item-' + id)?.scrollIntoView({ block: 'center' }))
  }

  focusDraft() {
    this.changeDetector.detectChanges()
    const box = document.querySelector('form.draft textarea') as HTMLTextAreaElement | null
    if (!box) return
    this.grow(box)
    this.animateDraft(box.form!, true)
    box.focus()
    box.setSelectionRange(box.value.length, box.value.length)
    setTimeout(this.keepVisible, 300)
  }

  ngOnDestroy(): void {
    window.visualViewport?.removeEventListener('resize', this.keepVisible)
  }

  keepDraftVisible() {
    const form = document.querySelector('form.draft') as HTMLFormElement | null
    if (!form || !form.contains(document.activeElement)) return
    const view = window.visualViewport
    const top = (view?.offsetTop ?? 0) + 16
    const bottom = (view?.offsetTop ?? 0) + (view?.height ?? innerHeight) - 16
    const rect = form.getBoundingClientRect()
    const shift = rect.bottom > bottom ? Math.min(rect.bottom - bottom, rect.top - top) : Math.min(rect.top - top, 0)
    if (shift) window.scrollBy({ top: shift, behavior: 'smooth' })
  }

  closeDraft() {
    const form = document.querySelector('form.draft') as HTMLFormElement | null
    const animation = form && this.animateDraft(form, false)
    if (animation) animation.addEventListener('finish', () => this.draft = undefined)
    else this.draft = undefined
  }

  animateDraft(form: HTMLFormElement, opening: boolean): Animation | undefined {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const frames: Keyframe[] = this.draft?.id
      ? [{ opacity: 0 }, { opacity: 1 }]
      : [{ height: 0, marginTop: 0, opacity: 0 }, { height: form.offsetHeight + 'px', marginTop: getComputedStyle(form).marginTop, opacity: 1 }]
    form.style.overflow = 'hidden'
    const animation = form.animate(opening ? frames : frames.reverse(), { duration: opening ? 260 : 200, easing: opening ? 'ease-out' : 'ease-in', fill: 'forwards' })
    animation.addEventListener('finish', () => {
      if (!opening) return
      form.style.overflow = ''
      animation.cancel()
    })
    return animation
  }

  grow(box: HTMLTextAreaElement) {
    const from = box.offsetHeight
    box.style.transition = 'none'
    box.style.height = '0'
    const to = Math.max(56, box.scrollHeight + box.offsetHeight - box.clientHeight)
    box.style.overflowY = to > parseFloat(getComputedStyle(box).maxHeight) ? 'auto' : 'hidden'
    box.style.height = from + 'px'
    box.offsetHeight
    box.style.transition = ''
    box.style.height = to + 'px'
    if (to != from) setTimeout(this.keepVisible, 220)
  }

  onEnter(event: KeyboardEvent, valid: boolean | null) {
    if (event.shiftKey) return
    event.preventDefault()
    if (valid && !this.savingDraft) this.saveDraft()
  }

  itemsIn(category: InfoCategory): PatientInfoItem[] {
    return this.info?.items.filter((item) => item.category == category) ?? []
  }

  startAdd(category: InfoCategory) {
    this.draft = { category, name: '' }
    this.error = ''
    this.focusDraft()
  }

  startEdit(item: PatientInfoItem) {
    this.draft = { id: item._id, category: item.category, name: item.name }
    this.error = ''
    this.focusDraft()
  }

  saveDraft() {
    if (!this.draft || !this.info) return
    const { id, category, name } = this.draft
    const request = id
      ? this.patientInfoService.updateItem(id, category, name)
      : this.patientInfoService.addItem(category, name)
    this.savingDraft = true
    const focused = document.activeElement as HTMLElement | null
    focused?.blur()
    request.subscribe({
      next: (saved) => {
        const items = this.info!.items
        this.info!.items = id ? items.map((item) => item._id == id ? saved : item) : [...items, saved]
        this.draft = undefined
        this.savingDraft = false
        this.showSaved(category)
      },
      error: (e) => {
        this.error = e.error?.message ?? 'Could not save'
        this.savingDraft = false
      }
    })
  }

  confirmDelete() {
    const item = this.deleting
    if (!item || !this.info) return
    this.patientInfoService.deleteItem(item._id).subscribe({
      next: () => {
        this.info!.items = this.info!.items.filter((other) => other._id != item._id)
        this.deleting = undefined
      },
      error: (e) => this.error = e.error?.message ?? 'Could not delete'
    })
  }
}
