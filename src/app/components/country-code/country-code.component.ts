import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { COUNTRIES, Country } from 'src/app/models/Country';

@Component({
    selector: 'app-country-code',
    templateUrl: './country-code.component.html',
    styleUrls: ['./country-code.component.css'],
    standalone: false
})
export class CountryCodeComponent {
  @Input() value = 'India'
  @Output() valueChange = new EventEmitter<string>()
  @ViewChild('search') search?: ElementRef<HTMLInputElement>
  @ViewChild('list') list?: ElementRef<HTMLUListElement>
  open = false
  query = ''
  active = 0

  constructor(private element: ElementRef) { }

  get selected(): Country {
    return COUNTRIES.find((country) => country.name == this.value) ?? COUNTRIES[0]
  }

  get filtered(): Country[] {
    const query = this.query.trim().toLowerCase()
    const digits = query.replace(/^\+/, '')
    if (/^\d+$/.test(digits)) {
      return COUNTRIES.filter((country) => country.dialCode.startsWith(`+${digits}`))
        .sort((a, b) => a.dialCode.length - b.dialCode.length)
    }
    return COUNTRIES.filter((country) => country.name.toLowerCase().includes(query))
  }

  flag(country: Country): string {
    return `assets/flags/${country.code.toLowerCase()}.png`
  }

  toggle() {
    this.open = !this.open
    if (this.open) {
      this.query = ''
      this.active = Math.max(0, this.filtered.indexOf(this.selected))
      setTimeout(() => {
        this.search?.nativeElement.focus()
        this.scrollToActive()
      })
    }
  }

  choose(country: Country) {
    this.value = country.name
    this.valueChange.emit(country.name)
    this.open = false
  }

  onKey(event: KeyboardEvent) {
    if (event.key == 'ArrowDown' || event.key == 'ArrowUp') {
      event.preventDefault()
      const step = event.key == 'ArrowDown' ? 1 : -1
      this.active = Math.min(Math.max(this.active + step, 0), this.filtered.length - 1)
      this.scrollToActive()
    } else if (event.key == 'Enter') {
      event.preventDefault()
      const country = this.filtered[this.active]
      if (country) {
        this.choose(country)
      }
    }
  }

  @HostListener('keydown.escape')
  close() {
    this.open = false
  }

  scrollToActive() {
    setTimeout(() => this.list?.nativeElement.children[this.active]?.scrollIntoView({ block: 'nearest' }))
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (this.open && !this.element.nativeElement.contains(event.target)) {
      this.open = false
    }
  }
}
