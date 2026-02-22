import { Injectable, signal, Inject, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, of, map } from 'rxjs';

export interface User {
  name: string;
  email: string;
}

export interface AuthResponse {
  status: 'success' | 'error';
  message: string;
  user?: User;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly SESSION_KEY = 'tourism_user';
  // Use the user's provided URL
  private readonly API_URL = 'https://script.google.com/macros/s/AKfycbx2chC1GgNDpNVlZPW0TbkJ9Fd_S09S8HxqAbFqWvhuoU5j5WIH0dN0VhvXfepZ1Ihx/exec';

  isLoggedIn = signal<boolean>(false);
  currentUser = signal<User | null>(null);

  private http = inject(HttpClient);
  private router = inject(Router);

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {
    if (isPlatformBrowser(this.platformId)) {
      const stored = localStorage.getItem(this.SESSION_KEY);
      if (stored) {
        try {
          const user: User = JSON.parse(stored);
          this.isLoggedIn.set(true);
          this.currentUser.set(user);
        } catch {
          localStorage.removeItem(this.SESSION_KEY);
        }
      }
    }
  }

  // Switching to GET method for better Google Sheets CORS support
  login(email: string, password: string): Observable<{ success: boolean; message: string; user?: User }> {
    const params = new HttpParams()
      .set('action', 'login')
      .set('email', email)
      .set('password', password);

    return this.http.get<AuthResponse>(this.API_URL, { params }).pipe(
      map(res => {
        if (res.status === 'success' && res.user) {
          this.isLoggedIn.set(true);
          this.currentUser.set(res.user);
          if (isPlatformBrowser(this.platformId)) {
            localStorage.setItem(this.SESSION_KEY, JSON.stringify(res.user));
          }
          return { success: true, message: res.message, user: res.user };
        }
        return { success: false, message: res.message };
      }),
      catchError(err => {
        console.error('Login error', err);
        return of({ success: false, message: 'Connection error. Please try again later.' });
      })
    );
  }

  signup(name: string, email: string, password: string): Observable<{ success: boolean; message: string }> {
    const params = new HttpParams()
      .set('action', 'signup')
      .set('name', name)
      .set('email', email)
      .set('password', password);

    return this.http.get<AuthResponse>(this.API_URL, { params }).pipe(
      map(res => {
        return { success: res.status === 'success', message: res.message };
      }),
      catchError(err => {
        console.error('Signup error', err);
        return of({ success: false, message: 'Connection error. Please try again later.' });
      })
    );
  }

  logout(): void {
    this.isLoggedIn.set(false);
    this.currentUser.set(null);
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem(this.SESSION_KEY);
    }
    this.router.navigate(['/landing']);
  }
}
