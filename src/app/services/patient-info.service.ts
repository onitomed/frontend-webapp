import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { InfoCategory, PatientInfo, PatientInfoItem, Sex } from '../models/PatientInfo';

const apiUrl = `${environment.apiUrl}/api/patientinfo`

@Injectable({
  providedIn: 'root'
})
export class PatientInfoService {

  constructor(private httpClient: HttpClient) { }

  public getInfo(): Observable<PatientInfo> {
    return this.httpClient.get<PatientInfo>(apiUrl, { responseType: 'json' });
  }

  public updateBasics(dateOfBirth: string | null, sex: Sex | null): Observable<PatientInfo> {
    return this.httpClient.put<PatientInfo>(apiUrl, { dateOfBirth, sex }, { responseType: 'json' });
  }

  public addItem(category: InfoCategory, title: string, details: string): Observable<PatientInfoItem> {
    return this.httpClient.post<PatientInfoItem>(`${apiUrl}/items`, { category, title, details }, { responseType: 'json' });
  }

  public updateItem(id: string, category: InfoCategory, title: string, details: string): Observable<PatientInfoItem> {
    return this.httpClient.put<PatientInfoItem>(`${apiUrl}/items/${id}`, { category, title, details }, { responseType: 'json' });
  }

  public deleteItem(id: string): Observable<{ id: string }> {
    return this.httpClient.delete<{ id: string }>(`${apiUrl}/items/${id}`, { responseType: 'json' });
  }
}
