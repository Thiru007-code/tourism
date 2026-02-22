import { Component, signal, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  // Bound to template via [(ngModel)]
  email = '';
  password = '';
  name = '';
  
  // UI State signals
  isRegister = signal(false);
  showPassword = signal(false);
  isLoading = signal(false);
  errorMessage = signal('');
  successMessage = signal('');

  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private cdr = inject(ChangeDetectorRef);
  private notificationService = inject(NotificationService);

  constructor() {
    // If already logged in, move to home
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }

  toggleMode(): void {
    this.isRegister.set(!this.isRegister());
    this.errorMessage.set('');
    this.successMessage.set('');
    this.email = '';
    this.password = '';
    this.name = '';
    this.cdr.detectChanges();
  }

  togglePassword(): void {
    this.showPassword.set(!this.showPassword());
  }


  onSubmit(): void {
    const e = this.email.trim();
    const p = this.password.trim();
    const n = this.name.trim();

    if (!e || !p || (this.isRegister() && !n)) {
      const msg = 'Please fill in all required fields.';
      this.errorMessage.set(msg);
      this.notificationService.warning(msg);
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');

    if (this.isRegister()) {
      this.authService.signup(n, e, p).subscribe({
        next: (result) => {
          this.isLoading.set(false);
          if (result.success) {
            this.successMessage.set(result.message);
            this.notificationService.success(result.message);
            this.isRegister.set(false);
            this.password = '';
            this.cdr.detectChanges();
          } else {
            this.errorMessage.set(result.message);
            this.notificationService.error(result.message);
          }
        },
        error: () => {
          this.isLoading.set(false);
          this.notificationService.error('Signup failed. Please check your connection.');
        }
      });
    } else {
      this.authService.login(e, p).subscribe({
        next: (result) => {
          if (result.success) {
            this.successMessage.set('Login successful!');
            this.notificationService.success(`Welcome back, ${result.user?.name || 'Explorer'}!`);
            const target = this.route.snapshot.queryParams['returnUrl'] || '/home';
            this.router.navigateByUrl(target).catch(() => this.router.navigate(['/home']));
          } else {
            this.isLoading.set(false);
            this.errorMessage.set(result.message);
            this.notificationService.error(result.message);
          }
        },
        error: () => {
          this.isLoading.set(false);
          this.notificationService.error('Login failed. Please check your connection.');
        }
      });
    }
  }
}
