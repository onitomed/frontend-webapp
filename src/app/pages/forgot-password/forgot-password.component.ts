import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { AuthService } from 'src/app/services/auth.service';

@Component({
    selector: 'app-forgot-password',
    templateUrl: './forgot-password.component.html',
    styleUrls: ['./forgot-password.component.css'],
    standalone: false
})
export class ForgotPasswordComponent {
  form: any = {
    email: null
  };
  message = ''
  errorMessage = ''
  isLoading = false

  constructor(private authService: AuthService, private titleService: Title) {
    this.titleService.setTitle("Forgot Password - ONITO");
  }

  onSubmit(): void {
    this.isLoading = true
    this.errorMessage = ''
    this.authService.forgotPassword(this.form.email).subscribe({
      next: (res) => {
        this.isLoading = false
        this.message = res.message
      },
      error: (err) => {
        this.isLoading = false
        this.errorMessage = err.error?.message ?? 'Could not send the reset link'
      }
    })
  }
}
