import { Component, OnInit, signal, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { Navigation } from './components/navigation/navigation';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { NotificationComponent } from './components/notification/notification';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navigation, CommonModule, NotificationComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private router = inject(Router);
  showNav = signal(false);

  ngOnInit(): void {
    // Set initial state
    this.updateNavVisibility(this.router.url);

    // Update on every navigation
    this.router.events
      .pipe(filter((e) => e instanceof NavigationEnd))
      .subscribe((e) => {
        this.updateNavVisibility((e as NavigationEnd).urlAfterRedirects);
      });
  }

  private updateNavVisibility(url: string): void {
    // Only hide navigation on landing and login pages
    const hideOn = ['/', '/landing', '/login'];
    // Clean URL for comparison (remove query params)
    const cleanUrl = url.split('?')[0];
    const hide = hideOn.includes(cleanUrl);
    this.showNav.set(!hide);
  }
}
