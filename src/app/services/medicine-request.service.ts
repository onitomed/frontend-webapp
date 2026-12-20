import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface MedicineRequest {
  patientName: string
  medicine: string
  diagnosis: string
  country: string
  email: string
  phone?: string
  agreeTerms: boolean
  agreeSelfPay: boolean
  website: string
}

@Injectable({
  providedIn: 'root'
})
export class MedicineRequestService {

  constructor(private httpClient: HttpClient) { }

  submit(request: MedicineRequest): Observable<{ id: string }> {
    return this.httpClient.post<{ id: string }>(`${environment.apiUrl}/api/medicine-requests`, request)
  }
}
