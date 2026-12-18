import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { INFO_CATEGORIES, InfoCategory, PatientInfo, PatientInfoItem, SEXES, Sex } from 'src/app/models/PatientInfo';
import { PatientInfoService } from 'src/app/services/patient-info.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';

interface Draft {
  id?: string
  category: InfoCategory
  title: string
  details: string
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
  hints: Record<InfoCategory, string> = {
    allergy: 'Medicines, foods or anything else that causes an allergic reaction',
    reaction: 'Medicines that caused side effects or a bad reaction',
    medical: 'Long-term conditions, surgeries, implants, blood group and anything useful in an emergency or at home'
  }
  sexes = SEXES
  today = new Date().toLocaleDateString('en-CA')
  dateOfBirth = ''
  sex: Sex | null = null
  savingBasics = false
  basicsSaved = false
  private savedTimer?: ReturnType<typeof setTimeout>
  basicsError = ''
  draft?: Draft
  savingDraft = false
  deleting?: PatientInfoItem
  error = ''

  constructor(private patientInfoService: PatientInfoService, private profileCache: ProfileCacheService, private titleService: Title) {
    this.titleService.setTitle("Patient Information - ONITO");
  }

  ngOnInit(): void {
    this.patientInfoService.getInfo().subscribe((info) => this.setInfo(info))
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
    this.basicsSaved = false
    this.basicsError = ''
    this.patientInfoService.updateBasics(this.dateOfBirth || null, this.sex).subscribe({
      next: (info) => {
        this.setInfo({ ...info, items: this.info?.items ?? info.items })
        this.basicsSaved = true
        this.savingBasics = false
        clearTimeout(this.savedTimer)
        this.savedTimer = setTimeout(() => this.basicsSaved = false, 5000)
      },
      error: (e) => {
        this.basicsError = e.error?.message ?? 'Could not save'
        this.savingBasics = false
      }
    })
  }

  itemsIn(category: InfoCategory): PatientInfoItem[] {
    return this.info?.items.filter((item) => item.category == category) ?? []
  }

  startAdd(category: InfoCategory) {
    this.draft = { category, title: '', details: '' }
    this.error = ''
  }

  startEdit(item: PatientInfoItem) {
    this.draft = { id: item._id, category: item.category, title: item.title, details: item.details ?? '' }
    this.error = ''
  }

  saveDraft() {
    if (!this.draft || !this.info) return
    const { id, category, title, details } = this.draft
    const request = id
      ? this.patientInfoService.updateItem(id, category, title, details)
      : this.patientInfoService.addItem(category, title, details)
    this.savingDraft = true
    request.subscribe({
      next: (saved) => {
        const items = this.info!.items
        this.info!.items = id ? items.map((item) => item._id == id ? saved : item) : [...items, saved]
        this.draft = undefined
        this.savingDraft = false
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
