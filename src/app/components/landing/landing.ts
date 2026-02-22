import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-landing',
  imports: [RouterModule, CommonModule],
  templateUrl: './landing.html',
  styleUrl: './landing.css',
})
export class LandingComponent {
  features = [
    { icon: '🏛️', title: 'Heritage Sites', desc: 'Explore UNESCO World Heritage monuments and ancient temples' },
    { icon: '🏖️', title: 'Pristine Beaches', desc: 'Discover sun-kissed shores and crystal-clear waters' },
    { icon: '🏔️', title: 'Hill Stations', desc: 'Escape to misty mountains and lush green valleys' },
    { icon: '🌿', title: 'Wildlife Sanctuaries', desc: 'Experience nature\'s finest in protected ecosystems' },
    { icon: '🍛', title: 'Culinary Tours', desc: 'Savour authentic regional flavours and street food' },
    { icon: '🎭', title: 'Cultural Festivals', desc: 'Immerse yourself in vibrant traditions and celebrations' },
  ];

  stats = [
    { value: '218M+', label: 'Tourists Annually' },
    { value: '15+', label: 'Destinations' },
    { value: '4.8★', label: 'Avg Rating' },
    { value: '100%', label: 'Satisfaction' },
  ];

  constructor(private authService: AuthService, private router: Router) {
    // If already logged in, redirect to home to keep the flow moving
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/home']);
    }
  }
}
