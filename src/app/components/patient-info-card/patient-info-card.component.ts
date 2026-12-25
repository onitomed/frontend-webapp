import { Component, Input } from '@angular/core';
import { INFO_CATEGORIES, InfoCategory, PatientInfo, PatientInfoItem, SEXES, ageFrom, excerpt } from 'src/app/models/PatientInfo';

@Component({
    selector: 'app-patient-info-card',
    templateUrl: './patient-info-card.component.html',
    styleUrls: ['./patient-info-card.component.css'],
    standalone: false
})
export class PatientInfoCardComponent {
  @Input() name?: string
  @Input() info?: PatientInfo
  categories = INFO_CATEGORIES

  get age(): number | null {
    return this.info?.dateOfBirth ? ageFrom(this.info.dateOfBirth) : null
  }

  get sex(): string {
    return SEXES.find((sex) => sex.value == this.info?.sex)?.label ?? 'Not added'
  }

  short(text: string): string {
    return excerpt(text)
  }

  itemsIn(category: InfoCategory): PatientInfoItem[] {
    return this.info?.items.filter((item) => item.category == category) ?? []
  }
}
