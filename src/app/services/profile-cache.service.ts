import { Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { User } from '../models/User';
import { PatientSm } from '../models/Patientsm';
import { UserService } from './user.service';
import { PatientService } from './patient.service';

// Keeps the logged-in user and their patients for the whole session, so pages
// show names instantly instead of fetching them again on every navigation.
@Injectable({
  providedIn: 'root'
})
export class ProfileCacheService {
  private user$?: Observable<User>
  private patients$?: Observable<[PatientSm]>

  constructor(private userService: UserService, private patientService: PatientService) { }

  getUser(): Observable<User> {
    if (!this.user$) {
      this.user$ = this.userService.getUser().pipe(shareReplay(1))
    }
    return this.user$
  }

  getPatients(): Observable<[PatientSm]> {
    if (!this.patients$) {
      this.patients$ = this.patientService.getAllPatients().pipe(shareReplay(1))
    }
    return this.patients$
  }

  clearPatients() {
    this.patients$ = undefined
  }

  setCurrentPatient(patientId: string) {
    this.getUser().subscribe((user) => {
      user.patientId = patientId
    })
  }
}
