import { Component, Input, OnInit } from '@angular/core';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';
import { User } from 'src/app/models/User';
import { PatientService } from 'src/app/services/patient.service';
import { PatientSm } from 'src/app/models/Patientsm';
import { forkJoin } from 'rxjs';
import { Patient } from 'src/app/models/Patient';
import { TokenStorageService } from 'src/app/services/token-storage.service';
import { SelectpatientService } from 'src/app/services/selectpatient.service';


@Component({
    selector: 'app-selectpatient',
    templateUrl: './selectpatient.component.html',
    styleUrls: ['./selectpatient.component.css'],
    standalone: false
})
export class SelectpatientComponent implements OnInit {
  @Input() pill = false

  user!: User; 
  patients!: [PatientSm];
  patientSm!: string;
  

  constructor(private profileCache: ProfileCacheService, private patientService: PatientService, private tokenStorageService: TokenStorageService, private selectpatientService: SelectpatientService) { }

  sendMessage(): void {
    // send message to subscribers via observable subject
    this.selectpatientService.sendUpdate('patientupdated');
  }

  ngOnInit(): void {
    forkJoin([this.profileCache.getUser(), this.profileCache.getPatients()]).subscribe(([user, patients]) => {
      this.user = user
      this.patients = patients

      if (this.patients.length!=null) {
        const p = this.patients.find((patient)=> patient.id==this.user.patientId)
        if (p!=null) {
          this.patientSm = p.name
        }
        else
          this.patientSm = this.patients[0].name
      }
    });
  }
  
  getPatientFromName(patientName: string) {
    this.patients.forEach(patient => {
      if (patient.name == patientName)
        return patient
      return null
    })
    
  }
  onChange(patientName: string) {
    
    const p = this.patients.find((patient)=> patient.name==patientName)
    if (p!=null) {
      this.patientService.getPatientById(p.id).subscribe((patient: Patient) => {
      this.tokenStorageService.saveToken(patient.token)
      this.profileCache.setCurrentPatient(p.id)
      this.tokenStorageService.saveUser(this.user)
      this.sendMessage()
    })
  }
    
}

}
