import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Collection, CollectionDetails, CollectionRequest } from '../models/Collection';

const apiUrl = `${environment.apiUrl}/api/collection`

@Injectable({
  providedIn: 'root'
})
export class CollectionService {

  constructor(private httpClient: HttpClient) { }

  public getCollections(): Observable<Collection[]> {
    return this.httpClient.get<Collection[]>(apiUrl, { responseType: 'json' });
  }

  public getCollection(id: string): Observable<Collection> {
    return this.httpClient.get<Collection>(`${apiUrl}/${id}`, { responseType: 'json' });
  }

  public bookCollection(request: CollectionRequest): Observable<Collection> {
    return this.httpClient.post<Collection>(apiUrl, request, { responseType: 'json' });
  }

  public updateCollection(id: string, details: CollectionDetails): Observable<Collection> {
    return this.httpClient.put<Collection>(`${apiUrl}/${id}`, details, { responseType: 'json' });
  }

  public cancelCollection(id: string): Observable<object> {
    return this.httpClient.delete(`${apiUrl}/${id}`);
  }
}
