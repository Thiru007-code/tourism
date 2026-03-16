import { Routes } from '@angular/router';
import { LandingComponent } from './components/landing/landing';
import { LoginComponent } from './components/login/login';
import { Home } from './components/home/home';
import { Destinations } from './components/destinations/destinations';
import { BookingComponent } from './components/booking/booking';
import { Contact } from './components/contact/contact';
import { RevenueComponent } from './components/revenue/revenue';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  // Public routes
  { path: '', redirectTo: 'landing', pathMatch: 'full' },
  { path: 'landing', component: LandingComponent },
  { path: 'login', component: LoginComponent },

  // Protected routes (require login)
  { path: 'home', component: Home, canActivate: [authGuard] },
  { path: 'destinations', component: Destinations, canActivate: [authGuard] },
  { path: 'booking', component: BookingComponent, canActivate: [authGuard] },
  { path: 'contact', component: Contact, canActivate: [authGuard] },
  { path: 'revenue', component: RevenueComponent, canActivate: [authGuard] },

  // Fallback
  { path: '**', redirectTo: 'landing' },
];
