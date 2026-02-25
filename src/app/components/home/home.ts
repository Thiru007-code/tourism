import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { TourismService, Destination } from '../../services/tourism.service';

// Declare Swal as any since it's loaded from CDN globally
declare const Swal: any;

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  domesticFeatured: Destination[] = [];
  internationalFeatured: Destination[] = [];
  specialPicks: Destination[] = [];
  private tourismService = inject(TourismService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    this.tourismService.getDestinations().subscribe((destinations) => {
      // Indian Favorites (First 8)
      this.domesticFeatured = destinations.filter(d => d.category === 'domestic').slice(0, 8);
      // Global Getaways (First 8)
      this.internationalFeatured = destinations.filter(d => d.category === 'international').slice(0, 8);
      // Special Exploration Picks (Some others)
      this.specialPicks = destinations.filter(d => 
        !this.domesticFeatured.includes(d) && 
        !this.internationalFeatured.includes(d)
      ).slice(0, 4);
    });
  }

  // Format price with Indian number formatting
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(price);
  }

  showDetails(destination: Destination): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const htmlContent = `
      <div style="text-align: left; font-family: -apple-system, sans-serif;">
        <img src="${destination.image}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 10px; margin-bottom: 15px;">
        <h3 style="color: #2563eb; font-size: 22px; margin-bottom: 10px;">${destination.name}</h3>
        <p style="color: #4b5563; margin-bottom: 15px;">${destination.description}</p>
        <div style="background: #eff6ff; padding: 10px; border-radius: 8px; margin-bottom: 15px;">
          <p style="margin: 0;">📍 <strong>Location:</strong> ${destination.location}</p>
          <p style="margin: 0;">💰 <strong>Package:</strong> Starting from ${this.formatPrice(destination.price)}</p>
        </div>
        <button id="home-swal-book-btn" style="width: 100%; background: #2563eb; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: bold; cursor: pointer;">Book This Trip Now</button>
      </div>
    `;

    Swal.fire({
      title: 'Destination Details',
      html: htmlContent,
      showConfirmButton: false,
      showCloseButton: true,
      didOpen: () => {
        const btn = document.getElementById('home-swal-book-btn');
        if (btn) {
          btn.onclick = () => {
            Swal.close();
            this.router.navigate(['/booking'], { queryParams: { destination: destination.name } });
          };
        }
      }
    });
  }
}
