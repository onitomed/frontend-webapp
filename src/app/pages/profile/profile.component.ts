import { Component, OnInit } from '@angular/core';
import { Clipboard } from '@angular/cdk/clipboard';
import { Router } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { Observable, catchError, forkJoin, of, timer } from 'rxjs';
import { User } from 'src/app/models/User';
import { PatientSm } from 'src/app/models/Patientsm';
import { Access } from 'src/app/models/Access';
import { Collection } from 'src/app/models/Collection';
import { PatientInfo } from 'src/app/models/PatientInfo';
import { UserService } from 'src/app/services/user.service';
import { PatientService } from 'src/app/services/patient.service';
import { PatientInfoService } from 'src/app/services/patient-info.service';
import { TokenStorageService } from 'src/app/services/token-storage.service';
import { ProfileCacheService } from 'src/app/services/profile-cache.service';
import { CollectionService } from 'src/app/services/collection.service';
import { MIN_LOADING_MS } from 'src/app/helpers/loading';

@Component({
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['./profile.component.css'],
    standalone: false
})
export class ProfileComponent implements OnInit {
  loading = true
  user?: User
  info?: PatientInfo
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
  grants: Access[] = []
  orders: Collection[] = []
  revoking?: Access
  revokeError = ''
  deleting?: PatientSm
  deleteError = ''
  deletingNow = false

  constructor(private userService: UserService, private patientService: PatientService, private profileCache: ProfileCacheService, private collectionService: CollectionService, private patientInfoService: PatientInfoService,
    private tokenStorageService: TokenStorageService, private router: Router, private clipboard: Clipboard, private titleService: Title) {
    this.titleService.setTitle("Profile - ONITO");
  }

  get currentName(): string {
    return (this.patients.find((patient) => patient.id == this.user?.patientId) ?? this.patients[0])?.name ?? ''
  }

  ngOnInit(): void {
    this.user = this.tokenStorageService.getUser()
    // Everything appears together. A part that fails to load is left out.
    const part = <T, D>(request: Observable<T>, missing: D) => request.pipe(catchError(() => of(missing)))
    forkJoin({
      user: part(this.profileCache.getUser(), this.user),
      patients: part(this.profileCache.getPatients(), []),
      orders: part(this.collectionService.getCollections(), []),
      grants: part(this.patientService.getGrantedAccess(), []),
      info: part(this.patientInfoService.getInfo(), undefined),
      invite: part(this.patientService.createInviteLink(), undefined),
      wait: timer(MIN_LOADING_MS)
    }).subscribe(({ user, patients, orders, grants, info, invite }) => {
      this.user = user
      this.patients = patients
      this.orders = orders
      this.grants = grants
      this.info = info
      if (invite) {
        this.inviteLink = `${window.location.origin}/#/view?token=${invite.link}`
        this.inviteExpiry = invite.expiresIn.replace('h', ' hours')
      }
      this.loading = false
    })
  }

  initials(name: string): string {
    return name.split(' ').map((word) => word.charAt(0)).join('').slice(0, 2).toUpperCase()
  }

  orderCancelled(order: Collection) {
    this.orders = this.orders.filter((item) => item.id != order.id)
  }

  invite() {
    this.inviteCopied = this.clipboard.copy(this.inviteLink)
  }

  get ownsSeveralPatients(): boolean {
    return new Set(this.grants.map((grant) => grant.patientId)).size > 1
  }

  deleteDependent() {
    const patient = this.deleting
    if (!patient) {
      return
    }
    this.deletingNow = true
    this.deleteError = ''
    this.patientService.deleteDependent(patient.id).subscribe({
      next: () => {
        this.patients = this.patients.filter((other) => other.id != patient.id)
        this.profileCache.clearPatients()
        this.deleting = undefined
        this.deletingNow = false
        this.collectionService.getCollections().subscribe((orders) => this.orders = orders)
        this.patientService.getGrantedAccess().subscribe((grants) => this.grants = grants)
        if (this.user?.patientId == patient.id) {
          this.switchToSelf()
        }
      },
      error: (e) => {
        this.deleteError = e.error?.message ?? 'Could not delete'
        this.deletingNow = false
      }
    })
  }

  switchToSelf() {
    const self = this.patients.find((patient) => patient.root) ?? this.patients[0]
    if (!self) {
      return
    }
    this.patientService.getPatientById(self.id).subscribe((p) => {
      this.tokenStorageService.saveToken(p.token)
      this.profileCache.setCurrentPatient(self.id)
      if (this.user) {
        this.user.patientId = self.id
        this.tokenStorageService.saveUser(this.user)
      }
      this.info = undefined
      this.patientInfoService.getInfo().subscribe((info) => this.info = info)
    })
  }

  revoke() {
    const access = this.revoking
    if (!access) {
      return
    }
    this.revokeError = ''
    this.patientService.revokeAccess(access).subscribe({
      next: () => {
        this.grants = this.grants.filter((grant) => grant !== access)
        this.revoking = undefined
      },
      error: (e) => {
        this.revokeError = e.error?.message ?? 'Could not revoke access'
      }
    })
  }

  openPatient(patient: PatientSm) {
    this.patientService.getPatientById(patient.id).subscribe((p) => {
      this.tokenStorageService.saveToken(p.token)
      this.profileCache.setCurrentPatient(patient.id)
      if (this.user) {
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
