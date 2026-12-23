import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

const AUTH_API = `${environment.apiUrl}/api/users/`;

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private http: HttpClient) { }
  login(email: string, password: string): Observable<any> {
    return this.http.post(AUTH_API + 'login', {
      email,
      password
    }, httpOptions);
  }
  forgotPassword(email: string): Observable<any> {
    return this.http.post(AUTH_API + 'forgot-password', {
      email
    }, httpOptions);
  }
  resetPassword(token: string, password: string): Observable<any> {
    return this.http.post(AUTH_API + 'reset-password', {
      token,
      password
    }, httpOptions);
  }
  register(name: string, email: string, password: string, signupToken?: string): Observable<any> {
    return this.http.post(AUTH_API + '', {
      name,
      email,
      password,
      signupToken
    }, httpOptions);
  }
  getSignupProfile(signupToken: string): Observable<any> {
    return this.http.post(AUTH_API + 'signup-link', {
      signupToken
    }, httpOptions);
  }
}