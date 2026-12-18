import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { UserService } from './user.service';
import { Observable } from 'rxjs';
import { PatientSm } from '../models/Patientsm';
import { Patient } from '../models/Patient';
import { Access } from '../models/Access';

const apiUrl = `${environment.apiUrl}/api/patient`

export interface InviteLink {
  link: string,
  expiresIn: string
}

@Injectable({
  providedIn: 'root'
})
export class PatientService {

  constructor(private httpClient: HttpClient) { }

  public getAllPatients(): Observable<[PatientSm]> {
    return this.httpClient.get<[PatientSm]>(`${apiUrl}/user`, { responseType: 'json'});
  }

  public deleteDependent(id: string): Observable<{ id: string }> {
    return this.httpClient.delete<{ id: string }>(`${apiUrl}/${id}`, { responseType: 'json' });
  }

  public getPatientById(id: string): Observable<Patient> {
    
    return this.httpClient.get<Patient>(`${apiUrl}/${id}`, {responseType:'json'})
  }
  public addPatientAccess(token: string): Observable<Patient> {
    return this.httpClient.post<Patient>(`${apiUrl}/user`, { patientToken: token },{ responseType: 'json'});
  }
  public createInviteLink(): Observable<InviteLink> {
    return this.httpClient.post<InviteLink>(`${apiUrl}/invite`, {}, { responseType: 'json'});
  }
  public getGrantedAccess(): Observable<Access[]> {
    return this.httpClient.get<Access[]>(`${apiUrl}/access`, { responseType: 'json'});
  }
  public revokeAccess(access: Access): Observable<object> {
    return this.httpClient.delete(`${apiUrl}/access/${access.patientId}/${access.userId}`);
  }
  public addNewPatient(name: string): Observable<Patient> {
    return this.httpClient.post<Patient>(`${apiUrl}`, { name: name, dependent: true },{ responseType: 'json'});
  }
}