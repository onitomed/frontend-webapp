import { Component, Input, OnInit } from '@angular/core';
import { INFO_CATEGORIES, InfoCategory, PatientInfo, SEXES, ageFrom } from 'src/app/models/PatientInfo';
import { PatientInfoService } from 'src/app/services/patient-info.service';

@Component({
    selector: 'app-patient-info-card',
    templateUrl: './patient-info-card.component.html',
    styleUrls: ['./patient-info-card.component.css'],
    standalone: false
})
export class PatientInfoCardComponent implements OnInit {
  @Input() name?: string
  info?: PatientInfo
  categories = INFO_CATEGORIES

  constructor(private patientInfoService: PatientInfoService) { }

  ngOnInit(): void {
    this.patientInfoService.getInfo().subscribe((info) => this.info = info)
  }

  get age(): number | null {
    return this.info?.dateOfBirth ? ageFrom(this.info.dateOfBirth) : null
  }

  get sex(): string {
    return SEXES.find((sex) => sex.value == this.info?.sex)?.label ?? 'Not added'
  }

  get brief(): string {
    const sex = SEXES.find((option) => option.value == this.info?.sex)?.label
    return [this.age != null ? `${this.age} years` : '', sex ?? ''].filter(Boolean).join(', ')
  }

  summary(category: InfoCategory): string {
    const titles = this.info?.items.filter((item) => item.category == category).map((item) => item.name) ?? []
    if (!titles.length) return ''
    return titles.slice(0, 3).join(', ') + (titles.length > 3 ? ` +${titles.length - 3} more` : '')
  }
}
