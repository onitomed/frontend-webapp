import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Title } from '@angular/platform-browser';
import { AuthService } from 'src/app/services/auth.service';

@Component({
    selector: 'app-reset-password',
    templateUrl: './reset-password.component.html',
    styleUrls: ['./reset-password.component.css'],
    standalone: false
})
export class ResetPasswordComponent {
  token = ''
  form: any = {
    password: null,
    confirm: null
  };
  isUpdated = false
  errorMessage = ''
  isLoading = false

  constructor(private route: ActivatedRoute, private authService: AuthService, private titleService: Title) {
    this.titleService.setTitle("Reset Password - ONITO");
    this.token = this.route.snapshot.queryParams['token'] ?? ''
  }

  onSubmit(): void {
    this.isLoading = true
    this.errorMessage = ''
    this.authService.resetPassword(this.token, this.form.password).subscribe({
      next: () => {
        this.isLoading = false
        this.isUpdated = true
      },
      error: (err) => {
        this.isLoading = false
        this.errorMessage = err.error?.message ?? 'Could not update the password'
      }
    })
  }
}
