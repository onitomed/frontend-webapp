import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { forkJoin } from 'rxjs';
import { COUNTRIES, Country } from 'src/app/models/Country';
import { CollectionService } from 'src/app/services/collection.service';
import { MedicineRequestService } from 'src/app/services/medicine-request.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';
import { TokenStorageService } from 'src/app/services/token-storage.service';

interface Order {
  medicine: string
  from: string
  to: string
  text: string
}

@Component({
    selector: 'app-rxscout',
    templateUrl: './rxscout.component.html',
    styleUrls: ['./rxscout.component.css'],
    standalone: false
})
export class RxscoutComponent implements OnInit {
  countries = COUNTRIES
  orders: Order[] = [
    { medicine: 'Silverstream', from: 'Manufacturer in Israel', to: 'Delhi, India', text: 'Silverstream delivered to a patient in Delhi, India. Unavailable at every chemist and distributor. Sourced directly from the manufacturer in Israel.' },
    { medicine: 'Tafamidis', from: 'Specialty distributor', to: 'Iran', text: 'Tafamidis sourced for a patient in Iran from specialty distributor.' }
  ]
  still = matchMedia('(prefers-reduced-motion: reduce)').matches
  form = {
    patientName: '',
    medicine: '',
    diagnosis: '',
    country: '',
    email: '',
    phoneCountry: 'India',
    phone: '',
    agreeTerms: false,
    agreeSelfPay: false,
    website: ''
  }
  sending = false
  submitted = false
  error = ''

  constructor(private medicineRequestService: MedicineRequestService, private profileCache: ProfileCacheService, private collectionService: CollectionService, private tokenStorage: TokenStorageService, private titleService: Title) {
    this.titleService.setTitle("RxScout - ONITO");
  }

  ngOnInit(): void {
    if (!this.tokenStorage.getToken()) return
    forkJoin([this.profileCache.getUser(), this.profileCache.getPatients()]).subscribe(([user, patients]) => {
      this.form.patientName ||= patients.find((patient) => patient.id == user.patientId)?.name ?? ''
      this.form.email ||= user.email
    })
    this.collectionService.getCollections().subscribe((bookings) => {
      const latest = bookings[0]
      if (!latest) return
      this.form.country ||= latest.address.country
      const [dialCode, ...number] = latest.phone?.split(' ') ?? []
      if (this.form.phone || !number.length) return
      const matches = this.countries.filter((country) => country.dialCode == dialCode)
      this.form.phoneCountry = (matches.find((country) => country.name == latest.address.country) ?? matches[0] ?? this.phoneCountry).name
      this.form.phone = number.join(' ')
    })
  }

  get phoneCountry(): Country {
    return this.countries.find((country) => country.name == this.form.phoneCountry) ?? this.countries[0]
  }

  flag(code: string): string {
    return `assets/flags/${code.toLowerCase()}.png`
  }

  get selectedCountry(): Country | undefined {
    return this.countries.find((country) => country.name == this.form.country)
  }

  grow(box: HTMLTextAreaElement) {
    box.style.height = 'auto'
    box.style.height = box.scrollHeight + box.offsetHeight - box.clientHeight + 'px'
  }

  onSubmit() {
    this.sending = true
    this.error = ''
    const { phoneCountry, phone, ...request } = this.form
    this.medicineRequestService.submit({ ...request, phone: phone.trim() ? `${this.phoneCountry.dialCode} ${phone.trim()}` : undefined }).subscribe({
      next: () => {
        this.sending = false
        this.submitted = true
        window.scrollTo({ top: 0, behavior: this.still ? 'auto' : 'smooth' })
      },
      error: (e) => {
        this.sending = false
        this.error = e.error?.message ?? 'Could not submit. Please try again.'
      }
    })
  }
}
