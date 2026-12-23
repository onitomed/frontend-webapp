import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from 'src/app/services/auth.service';
import { ReportsService } from 'src/app/services/reports.service';
import { TokenStorageService } from 'src/app/services/token-storage.service';
@Component({
    selector: 'app-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css'],
    standalone: false
})
export class RegisterComponent implements OnInit {
  form: any = {
    name: null,
    email: null,
    password: null,
  };
  isSuccessful = false;
  isSignUpFailed = false;
  errorMessage = '';
  isLoading = false
  firstUploaded = false
  // set when a dependent opens the sign-up link for their existing profile
  signupToken = ''
  profileName = ''
  linkError = ''
  maxName = 20
  constructor(private route: ActivatedRoute, private authService: AuthService, private tokenStorage: TokenStorageService, private reportsService: ReportsService, private titleService: Title) {
    this.titleService.setTitle("Sign Up - ONITO");
  }
  ngOnInit(): void {
    this.signupToken = this.route.snapshot.queryParams['signup'] ?? ''
    if (!this.signupToken) return
    this.isLoading = true
    this.authService.getSignupProfile(this.signupToken).subscribe({
      next: ({ name }) => {
        this.isLoading = false
        this.profileName = name
        this.maxName = 100
        this.form.name = name
      },
      error: (err) => {
        this.isLoading = false
        this.linkError = err.error?.message ?? 'Could not connect. Please try again.'
      }
    })
  }
  onSubmit(): void {
    this.isLoading = true
    const { name, email, password } = this.form;
    this.authService.register(name, email, password, this.signupToken || undefined).subscribe(
      data => {
        this.tokenStorage.saveToken(data.token);
        this.tokenStorage.saveUser(data);
        if (this.signupToken) {
          this.isLoading = false
          this.isSuccessful = true
          return
        }
        this.reportsService.uploadFirst().subscribe({next: () => {
       
          this.isLoading = false
          this.isSuccessful = true;
          this.isSignUpFailed = false;
          this.firstUploaded = true
          
        },
        error: () => {
          this.isLoading = false
        this.isSuccessful = true;
        this.isSignUpFailed = false;
          
        }})
        
      },
      err => {
        this.isLoading = false
        this.errorMessage = err.error.message;
        this.isSignUpFailed = true;
      }
    );
  }

  goHome(): void {
    window.location.href = '/#/home'
    window.location.reload()
  }
}
