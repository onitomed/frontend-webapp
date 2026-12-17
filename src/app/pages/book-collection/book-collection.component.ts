import { Component, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { forkJoin } from 'rxjs';
import { Collection } from 'src/app/models/Collection';
import { COUNTRIES, Country } from 'src/app/models/Country';
import { CollectionService } from 'src/app/services/collection.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';

const PRICES = {
  pickup: [500, 750],
  india: [500, 1000],
  international: [5000, 10000]
}

@Component({
    selector: 'app-book-collection',
    templateUrl: './book-collection.component.html',
    styleUrls: ['./book-collection.component.css'],
    standalone: false
})
export class BookCollectionComponent implements OnInit {
  countries = COUNTRIES
  patientName = ''
  form = {
    name: '',
    email: '',
    phoneCountry: 'India',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    postcode: '',
    country: 'India',
    method: 'post' as 'pickup' | 'post',
    returnService: false
  }
  bookings: Collection[] = []
  booked?: Collection
  sending = false
  error = ''

  constructor(private collectionService: CollectionService, private profileCache: ProfileCacheService, private titleService: Title) {
    this.titleService.setTitle("Book Collection - ONITO");
  }

  ngOnInit(): void {
    forkJoin([this.profileCache.getUser(), this.profileCache.getPatients()]).subscribe(([user, patients]) => {
      this.patientName = patients.find((patient) => patient.id == user.patientId)?.name ?? ''
      this.form.name = this.form.name || user.name
      this.form.email = this.form.email || user.email
    })
    this.collectionService.getCollections().subscribe((bookings) => {
      this.bookings = bookings
    })
  }

  get phoneCountry(): Country {
    return this.countries.find((country) => country.name == this.form.phoneCountry) ?? this.countries[0]
  }

  flag(code: string): string {
    return String.fromCodePoint(...[...code].map((letter) => 0x1F1E6 + letter.charCodeAt(0) - 65))
  }

  get inIndia(): boolean {
    return this.form.country.trim().toLowerCase() == 'india'
  }

  get inDelhi(): boolean {
    return this.inIndia && /^1100(0[1-9]|[1-9]\d)$/.test(this.form.postcode.trim())
  }

  get price(): number {
    const prices = this.form.method == 'pickup' ? PRICES.pickup : this.inIndia ? PRICES.india : PRICES.international
    return prices[this.form.returnService ? 1 : 0]
  }

  countryChanged() {
    if (!this.form.phone) {
      this.form.phoneCountry = this.form.country
    }
    this.addressChanged()
  }

  addressChanged() {
    if (!this.inDelhi && this.form.method == 'pickup') {
      this.form.method = 'post'
    }
  }

  onSubmit() {
    this.error = ''
    this.sending = true
    const phone = this.form.phone.replace(/\D/g, '')
    const dialCode = this.phoneCountry.dialCode
    this.collectionService.bookCollection({
      name: this.form.name,
      email: this.form.email,
      phone: phone ? `${dialCode} ${phone}` : undefined,
      address: {
        line1: this.form.line1,
        line2: this.form.line2,
        city: this.form.city,
        postcode: this.form.postcode,
        country: this.form.country
      },
      method: this.form.method,
      returnService: this.form.returnService
    }).subscribe({
      next: (booking) => {
        this.sending = false
        this.booked = booking
        this.bookings = [booking, ...this.bookings]
        window.scrollTo({ top: 0 })
      },
      error: (e) => {
        this.sending = false
        this.error = e.error?.message ?? 'Could not book the collection. Please try again.'
      }
    })
  }
}
