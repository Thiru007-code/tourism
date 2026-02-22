import { Component, OnInit, inject, PLATFORM_ID, Inject } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { TourismService, Destination } from '../../services/tourism.service';

// Declare Swal as any since it's loaded from CDN globally
declare const Swal: any;

@Component({
  selector: 'app-destinations',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './destinations.html',
  styleUrl: './destinations.css',
})
export class Destinations implements OnInit {
  allDestinations: Destination[] = [];
  filteredDestinations: Destination[] = [];
  
  // Computed groupings
  get domesticDestinations(): Destination[] {
    return this.filteredDestinations.filter(d => d.category === 'domestic');
  }

  get internationalDestinations(): Destination[] {
    return this.filteredDestinations.filter(d => d.category === 'international');
  }

  destinationTypes: string[] = [];
  searchQuery: string = '';
  selectedType: string = 'all';
  selectedPriceRange: string = 'all';
  selectedCategory: string = 'all'; // 'all' | 'domestic' | 'international'
  headerBackgroundImage: string = '';

  private router = inject(Router);
  private tourismService = inject(TourismService);
  private platformId = inject(PLATFORM_ID);

  constructor() {}

  ngOnInit(): void {
    // Load all destinations
    this.tourismService.getDestinations().subscribe((destinations) => {
      this.allDestinations = destinations;
      this.filteredDestinations = destinations;
      // Set header background image from first destination
      if (destinations.length > 0) {
        this.headerBackgroundImage = destinations[0].backgroundImage || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1200&h=600&fit=crop';
      }
    });

    // Load destination types
    this.destinationTypes = this.tourismService.getDestinationTypes();
  }

  onSearch(): void {
    this.filterDestinations();
  }

  onFilter(): void {
    this.filterDestinations();
  }

  // Helper method to check if price matches selected range
  private matchesPriceRange(price: number, range: string): boolean {
    if (range === 'all') return true;

    // Prices for international are much higher, so we need bigger ranges or dynamic scale
    const ranges: { [key: string]: { min: number; max: number | null } } = {
      '0-5000': { min: 0, max: 5000 },
      '5000-10000': { min: 5000, max: 10000 },
      '10000-20000': { min: 10000, max: 20000 },
      '20000-50000': { min: 20000, max: 50000 },
      '50000+': { min: 50000, max: null },
    };

    const selectedRange = ranges[range];
    if (!selectedRange) return false;

    if (selectedRange.max === null) {
      return price >= selectedRange.min;
    }
    return price >= selectedRange.min && price < selectedRange.max;
  }

  filterDestinations(): void {
    let results = this.allDestinations;

    // Apply category filter
    if (this.selectedCategory !== 'all') {
      results = results.filter(d => d.category === this.selectedCategory);
    }

    // Apply search filter
    if (this.searchQuery.trim()) {
      results = results.filter(
        (d) =>
          d.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          d.location.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          d.description.toLowerCase().includes(this.searchQuery.toLowerCase()),
      );
    }

    // Apply type filter
    if (this.selectedType !== 'all') {
      results = results.filter((d) => d.type === this.selectedType);
    }

    // Apply price range filter
    if (this.selectedPriceRange !== 'all') {
      results = results.filter((d) => this.matchesPriceRange(d.price, this.selectedPriceRange));
    }

    this.filteredDestinations = results;
  }

  // Get price range display text
  getPriceRangeLabel(range: string): string {
    const labels: { [key: string]: string } = {
      all: 'All Prices',
      '0-5000': 'Under ₹5,000',
      '5000-10000': '₹5,000 - ₹10,000',
      '10000-20000': '₹10,000 - ₹20,000',
      '20000-50000': '₹20,000 - ₹50,000',
      '50000+': 'Above ₹50,000',
    };
    return labels[range] || range;
  }

  // Format price with Indian number formatting
  formatPrice(price: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  }

  showDetailsInSweetAlert(destination: Destination): void {
    if (!isPlatformBrowser(this.platformId)) return;

    const isMobile = window.innerWidth < 640;
    
    // Create HTML content for the alert with price information
    const htmlContent = `
      <div style="text-align: left; font-family: 'Inter', -apple-system, sans-serif; overflow-x: hidden;">
        <!-- Header Section -->
        <div style="display: flex; flex-direction: ${isMobile ? 'column' : 'row'}; gap: 20px; margin-bottom: 25px; align-items: ${isMobile ? 'center' : 'flex-start'};">
          <img src="${destination.image}" 
               alt="${destination.name}" 
               style="width: ${isMobile ? '100%' : '180px'}; max-width: ${isMobile ? '280px' : '180px'}; height: ${isMobile ? '180px' : '180px'}; object-fit: cover; border-radius: 12px; border: 4px solid #2563eb; box-shadow: 0 10px 25px -5px rgba(37, 99, 235, 0.2);">
          <div style="flex: 1; min-width: 0; width: 100%;">
            <h3 style="margin: 0 0 10px; color: #2563eb; font-size: ${isMobile ? '22px' : '28px'}; font-weight: 800; line-height: 1.2;">📍 ${destination.name}</h3>
            <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px;">
              <span style="background: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">${destination.type}</span>
              <span style="background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">⭐ ${destination.rating} Rating</span>
            </div>
            <p style="margin: 6px 0; font-size: 14px; color: #4b5563;"><strong style="color: #1e293b;">📍 Location:</strong> ${destination.location}</p>
            <p style="margin: 6px 0; font-size: 14px; color: #4b5563;"><strong style="color: #1e293b;">👥 Visitors:</strong> ${destination.visitors.toLocaleString()}/year</p>
            <p style="margin: 12px 0 0; font-size: 18px; color: #16a34a; font-weight: 800;">💰 ${this.formatPrice(destination.price)} <span style="font-size: 12px; font-weight: 400; color: #6b7280;">/ person</span></p>
          </div>
        </div>
        
        <!-- Description Section -->
        <div style="background: #f8fafc; padding: 20px; border-radius: 16px; margin-bottom: 25px; border: 1px solid #e2e8f0; position: relative;">
          <h4 style="color: #1e293b; margin: 0 0 10px; font-size: 16px; font-weight: 700; display: flex; align-items: center; gap: 8px;">
            <span style="color: #2563eb;">📝</span> Overview
          </h4>
          <p style="color: #475569; line-height: 1.7; margin: 0; font-size: 14px;">${destination.description}</p>
        </div>
        
        <!-- Quick Info Grid -->
        <div style="display: grid; grid-template-columns: ${isMobile ? '1fr' : '1fr 1fr'}; gap: 12px; margin-bottom: 25px;">
          <div style="background: #ffffff; padding: 15px; border-radius: 12px; border: 1px solid #f1f5f9; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
            <p style="color: #64748b; font-size: 11px; font-weight: 700; text-transform: uppercase; margin: 0 0 4px;">📅 Best Time</p>
            <p style="color: #1e293b; margin: 0; font-size: 14px; font-weight: 600;">October to March</p>
          </div>
          <div style="background: #ffffff; padding: 15px; border-radius: 12px; border: 1px solid #f1f5f9; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
            <p style="color: #64748b; font-size: 11px; font-weight: 700; text-transform: uppercase; margin: 0 0 4px;">⏱️ Trip Duration</p>
            <p style="color: #1e293b; margin: 0; font-size: 14px; font-weight: 600;">2-5 Days</p>
          </div>
        </div>
        
        <!-- Inclusions Box -->
        <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 20px; border-radius: 16px; margin-bottom: 25px; color: white;">
          <h4 style="color: white; margin: 0 0 15px; font-size: 15px; font-weight: 700; display: flex; align-items: center; gap: 8px;">
            <span>✨</span> What's Included:
          </h4>
          <div style="display: grid; grid-template-columns: ${isMobile ? '1fr' : '1fr 1fr'}; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500;">
              <span style="background: rgba(255,255,255,0.2); padding: 2px; rounded: 4px;">✓</span> Hotel Stay
            </div>
            <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500;">
              <span style="background: rgba(255,255,255,0.2); padding: 2px; rounded: 4px;">✓</span> Sightseeing
            </div>
            <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500;">
              <span style="background: rgba(255,255,255,0.2); padding: 2px; rounded: 4px;">✓</span> Breakfast
            </div>
            <div style="display: flex; align-items: center; gap: 8px; font-size: 13px; font-weight: 500;">
              <span style="background: rgba(255,255,255,0.2); padding: 2px; rounded: 4px;">✓</span> Luxury Transport
            </div>
          </div>
        </div>
        
        <!-- Action Buttons -->
        <div style="display: flex; flex-direction: ${isMobile ? 'column' : 'row'}; gap: 12px; margin-top: 20px;">
          <button id="swal-book-btn" style="flex: 1.5; background: #2563eb; color: white; border: none; padding: 16px; border-radius: 12px; font-weight: 700; cursor: pointer; transition: all 0.3s; font-size: 16px; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.4);">
            ✈️ Book Trip: ${this.formatPrice(destination.price)}
          </button>
          <button id="swal-close-btn" style="flex: 1; background: #f1f5f9; color: #64748b; border: none; padding: 16px; border-radius: 12px; font-weight: 700; cursor: pointer; transition: all 0.3s; font-size: 16px;">
            Dismiss
          </button>
        </div>
      </div>
    `;

    Swal.fire({
      title: `📌 ${destination.name}`,
      html: htmlContent,
      width: 800,
      padding: '30px',
      background: '#ffffff',
      showCloseButton: true,
      showConfirmButton: false,
      showCancelButton: false,
      allowOutsideClick: true,
      allowEscapeKey: true,
      didOpen: () => {
        // Add click event for Book Now button inside SweetAlert
        const bookBtn = document.getElementById('swal-book-btn');
        const closeBtn = document.getElementById('swal-close-btn');

        if (bookBtn) {
          bookBtn.addEventListener('click', () => {
            Swal.close();
            // Show confirmation message with price
            setTimeout(() => {
              Swal.fire({
                title: 'Booking Started!',
                html: `Booking process for <strong>${destination.name}</strong> has started.<br>Package price: ${this.formatPrice(destination.price)}<br>Redirecting to booking page...`,
                icon: 'success',
                confirmButtonColor: '#2563eb',
              }).then(() => {
                // You can pass the destination and price to booking page via state or query params
                this.router.navigate(['/booking'], {
                  queryParams: {
                    destination: destination.name,
                    price: destination.price
                  }
                });
              });
            }, 100);
          });

          // Add hover effects
          bookBtn.addEventListener('mouseenter', () => {
            bookBtn.style.transform = 'translateY(-2px)';
            bookBtn.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.3)';
          });

          bookBtn.addEventListener('mouseleave', () => {
            bookBtn.style.transform = 'translateY(0)';
            bookBtn.style.boxShadow = 'none';
          });
        }

        if (closeBtn) {
          closeBtn.addEventListener('click', () => {
            Swal.close();
          });

          // Add hover effects
          closeBtn.addEventListener('mouseenter', () => {
            closeBtn.style.background = '#e5e7eb';
          });

          closeBtn.addEventListener('mouseleave', () => {
            closeBtn.style.background = '#f3f4f6';
          });
        }
      },
    });
  }
}
