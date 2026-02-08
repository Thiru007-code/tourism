import { Routes } from '@angular/router';
import { Home } from './components/home/home';
import { Destinations } from './components/destinations/destinations';
import { BookingComponent } from './components/booking/booking';
import { Contact } from './components/contact/contact';

export const routes: Routes = [
  { path: '', component: Home },
  { path: 'home', component: Home },
  { path: 'destinations', component: Destinations },
  { path: 'booking', component: BookingComponent },
  { path: 'contact', component: Contact },
  { path: '**', redirectTo: '' },
];
