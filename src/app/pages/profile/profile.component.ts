import { Component, OnInit } from '@angular/core';
import { Clipboard } from '@angular/cdk/clipboard';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { User } from 'src/app/models/User';
import { PatientSm } from 'src/app/models/Patientsm';
import { UserService } from 'src/app/services/user.service';
import { PatientService } from 'src/app/services/patient.service';
import { TokenStorageService } from 'src/app/services/token-storage.service';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.css'],
    standalone: false
})
export class ProfileComponent implements OnInit {
  user?: User
  patients: PatientSm[] = []
  inviteLink = ''
  inviteExpiry = ''
  inviteCopied = false
  showAddPerson = false
  newPerson = false
  form: any = {
    sharelink: '',
    name: ''
  };
  error = ''

  constructor(private userService: UserService, private patientService: PatientService,
    private tokenStorageService: TokenStorageService, private router: Router, private clipboard: Clipboard, private titleService: Title) {
    this.titleService.setTitle("Profile - ONITO");
  }

  ngOnInit(): void {
    this.userService.getUser().subscribe((user) => {
      this.user = user
    })
    this.patientService.getAllPatients().subscribe((patients) => {
      this.patients = patients
    })
    this.patientService.createInviteLink().subscribe((res) => {
      this.inviteLink = `${window.location.origin}/#/view?token=${res.link}`
      this.inviteExpiry = res.expiresIn.replace('h', ' hours')
    })
  }

  get currentPatient(): PatientSm | undefined {
    return this.patients.find((patient) => patient.id == this.user?.patientId)
  }

  initials(name: string): string {
    return name.split(' ').map((word) => word.charAt(0)).join('').slice(0, 2).toUpperCase()
  }

  invite() {
    this.inviteCopied = this.clipboard.copy(this.inviteLink)
  }

  openPatient(patient: PatientSm) {
    this.patientService.getPatientById(patient.id).subscribe((p) => {
      this.tokenStorageService.saveToken(p.token)
      if (this.user) {
        this.user.patientId = patient.id
        this.tokenStorageService.saveUser(this.user)
      }
      this.router.navigateByUrl('/reports')
    })
  }

  onSubmit() {
    this.error = ''
    const token = this.form.sharelink.slice(this.form.sharelink.search('token=')+6, this.form.sharelink.length)
    this.patientService.addPatientAccess(token).subscribe({
      next: (res) => {
        this.tokenStorageService.saveToken(res.token)
        this.reloadPage()
      },
      error: (e) => {
        this.error = this.errorText(e.error?.message)
      }
    })
  }

  onSubmitNew() {
    this.error = ''
    this.patientService.addNewPatient(this.form.name).subscribe({
      next: (res) => {
        this.tokenStorageService.saveToken(res.token)
        this.reloadPage()
      },
      error: (e) => {
        this.error = e.error?.message ?? 'Could not add person'
      }
    })
  }

  errorText(message: string): string {
    if (message == 'Already has access')
      return 'You already have access to this person'
    if (message == 'Patient not found')
      return 'No person found for this invite link'
    if (message == 'Invite link expired')
      return 'This invite link has expired. Ask for a new one.'
    if (message == 'This link can only be used to view reports')
      return 'This is a link for viewing reports. Ask for an invite link instead.'
    return 'This invite link is not valid'
  }

  logout() {
    this.userService.logout()
    this.router.navigateByUrl('/').then(() => this.reloadPage())
  }

  reloadPage(): void {
    window.location.reload();
  }
}
