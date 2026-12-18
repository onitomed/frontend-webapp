import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute } from '@angular/router';
import { INFO_CATEGORIES, InfoCategory, PatientInfo, PatientInfoItem, SEXES, Sex, excerpt } from 'src/app/models/PatientInfo';
import { PatientInfoService } from 'src/app/services/patient-info.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';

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
export class PatientInfoComponent implements OnInit {
  info?: PatientInfo
  name = ''
  categories = INFO_CATEGORIES
  sexes = SEXES
  today = new Date().toLocaleDateString('en-CA')
  dateOfBirth = ''
  sex: Sex | null = null
  savingBasics = false
  saved?: 'basics' | InfoCategory
  target?: string
  private savedTimer?: ReturnType<typeof setTimeout>
  basicsError = ''
  draft?: Draft
  savingDraft = false
  deleting?: PatientInfoItem
  error = ''

  constructor(private patientInfoService: PatientInfoService, private profileCache: ProfileCacheService, private route: ActivatedRoute, private titleService: Title) {
    this.titleService.setTitle("Medical Information - ONITO");
  }

  ngOnInit(): void {
    this.patientInfoService.getInfo().subscribe((info) => {
      this.setInfo(info)
      const add = this.route.snapshot.queryParamMap.get('add')
      const category = this.categories.find((option) => option.value == add)
      if (category) this.startAdd(category.value)
      const item = this.route.snapshot.queryParamMap.get('item')
      if (item && info.items.some((other) => other._id == item)) this.showItem(item)
    })
    this.profileCache.getUser().subscribe((user) => {
      this.profileCache.getPatients().subscribe((patients) => {
        this.name = (patients.find((patient) => patient.id == user.patientId) ?? patients[0])?.name ?? ''
      })
    })
  }

  setInfo(info: PatientInfo) {
    this.info = info
    this.dateOfBirth = info.dateOfBirth?.slice(0, 10) ?? ''
    this.sex = info.sex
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
    this.target = id
    setTimeout(() => document.getElementById('item-' + id)?.scrollIntoView({ block: 'center' }))
    setTimeout(() => this.target = undefined, 2500)
  }

  focusDraft() {
    setTimeout(() => {
      const box = document.querySelector('form.draft textarea') as HTMLTextAreaElement | null
      if (!box) return
      this.grow(box)
      box.focus()
      box.setSelectionRange(box.value.length, box.value.length)
    })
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
  }

  onEnter(event: KeyboardEvent, valid: boolean | null) {
    if (event.shiftKey) return
    event.preventDefault()
    if (valid && !this.savingDraft) this.saveDraft()
  }

  short(text: string): string {
    return excerpt(text)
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
