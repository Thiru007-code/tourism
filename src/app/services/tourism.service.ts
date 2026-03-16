import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { map, catchError } from 'rxjs/operators';

export interface Destination {
  id: number;
  name: string;
  location: string;
  description: string;
  image: string;
  backgroundImage: string;
  type: string;
  rating: number;
  visitors: number;
  price: number; // Inclusive of standard transport
  category: 'domestic' | 'international';
  transportMultiplier: number;
  inclusions: string[];
  bestTime: string;
  bestPlaces: string[];
  allowedTransport: string[];
}

export interface Booking {
  id: number | string;
  destination: string;
  name: string;
  email: string;
  phone: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  numberOfPeople: number;
  transportType: string;
  totalAmount: number;
  specialRequests: string;
  status?: 'Confirmed' | 'Pending' | 'Cancelled';
}

export interface TransportOption {
  type: string;
  icon: string;
  description: string;
}

export interface RevenueStats {
  totalRevenue: number;
  totalBookings: number;
  revenueByDestination: { name: string; count: number; revenue: number; popularity: number }[];
  monthlyRevenue: { month: string; revenue: number }[];
  statusBreakdown: { status: string; count: number; percentage: number }[];
  mostBooked: { name: string; count: number } | null;
  leastBooked: { name: string; count: number } | null;
}

@Injectable({
  providedIn: 'root',
})
export class TourismService {
  private http = inject(HttpClient);
  private api_url = 'https://script.google.com/macros/s/AKfycbx2chC1GgNDpNVlZPW0TbkJ9Fd_S09S8HxqAbFqWvhuoU5j5WIH0dN0VhvXfepZ1Ihx/exec';

  private destinations: Destination[] = [
    // Domestic - Tamil Nadu
    { id: 1, name: 'Trichy Temple', location: 'Trichy', description: 'Experience the spiritual aura of Ranganathaswamy temple.', image: 'https://c9admin.cottage9.com/uploads/2329/Ranganathaswamy-Temple-Srirangam.jpg', backgroundImage: '', type: 'Temple', rating: 4.8, visitors: 50000000, price: 4500, category: 'domestic', transportMultiplier: 1.0, inclusions: ['Hotel Stay', 'Temple Tour', 'Local Meals', 'Rickshaw'], bestTime: 'All Year', bestPlaces: ['Rockfort Temple', 'Srirangam Temple', 'Cauvery River'], allowedTransport: ['Standard Sedan', 'Traveler Bus'] },
    { id: 2, name: 'Kodaikanal', location: 'Tamil Nadu', description: 'The Princess of Hill Stations with misty landscapes.', image: 'https://imgcld.yatra.com/ytimages/image/upload/t_yt_blog_c_fill_q_auto:good_f_auto_w_800_h_500/v1527667303/Kodaikanal_Blog99_1527665982.jpg', backgroundImage: '', type: 'Hill Station', rating: 4.6, visitors: 35000000, price: 12500, category: 'domestic', transportMultiplier: 2.1, inclusions: ['Villa Stay', 'Lake Boating', 'Breakfast', 'Private Car'], bestTime: 'April to June', bestPlaces: ['Kodai Lake', 'Coakers Walk', 'Pillar Rocks'], allowedTransport: ['Standard Sedan', 'Luxury SUV', 'Traveler Bus'] },
    { id: 3, name: 'Tanjore Temple', location: 'Tanjore', description: 'Witness the Chola architectural brilliance.', image: 'https://www.templewalks.com/wp-content/uploads/2025/06/Brihadeeswarar-temple.png', backgroundImage: '', type: 'Temple', rating: 4.7, visitors: 40000000, price: 5500, category: 'domestic', transportMultiplier: 1.2, inclusions: ['A/C Stay', 'Guided Tour', 'Museum Visit', 'Private Auto'], bestTime: 'October to February', bestPlaces: ['Big Temple', 'Maratha Palace', 'Saraswathi Mahal'], allowedTransport: ['Standard Sedan', 'Traveler Bus'] },
    { id: 5, name: 'Ooty', location: 'Tamil Nadu', description: 'Queen of Hill Stations with beautiful tea gardens.', image: 'https://blog.rideally.com/wp-content/uploads/2022/05/Ooty.jpg', backgroundImage: '', type: 'Hill Station', rating: 4.8, visitors: 30000000, price: 14000, category: 'domestic', transportMultiplier: 2.0, inclusions: ['Hotel Stay', 'Sightseeing', 'Breakfast', 'Luxury Transport'], bestTime: 'October to March', bestPlaces: ['Botanical Garden', 'Ooty Lake', 'Doddabetta Peak'], allowedTransport: ['Standard Sedan', 'Luxury SUV', 'Traveler Bus'] },
    { id: 7, name: 'Meenakshi Temple', location: 'Madurai', description: 'A historic Hindu temple on the southern bank of Vaigai.', image: 'https://www.archidust.com/blog/wp-content/uploads/2025/10/meenakshi-temple-in-Madurai-scaled.webp', backgroundImage: '', type: 'Temple', rating: 4.7, visitors: 60000000, price: 6500, category: 'domestic', transportMultiplier: 1.6, inclusions: ['Hotel Stay', 'Special Darshan', 'Heritage Walk', 'Auto Rickshaw'], bestTime: 'October to March', bestPlaces: ['Meenakshi Temple', 'Thirumalai Palace', 'Gandhi Museum'], allowedTransport: ['Standard Sedan', 'Traveler Bus'] },
    { id: 8, name: 'Rameshwaram', location: 'Tamil Nadu', description: 'One of the holiest places in India for Hindus.', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&fit=crop', backgroundImage: '', type: 'Temple', rating: 4.9, visitors: 45000000, price: 8500, category: 'domestic', transportMultiplier: 2.2, inclusions: ['Sea View Room', 'Temple Darshan', 'Pamban Bridge Visit', 'Breakfast'], bestTime: 'October to April', bestPlaces: ['Ramanathaswamy Temple', 'Dhanushkodi', 'Agni Teertham'], allowedTransport: ['Standard Sedan', 'Traveler Bus'] },
    { id: 9, name: 'Mahabalipuram', location: 'Tamil Nadu', description: 'Famous for its UNESCO World Heritage site of Hindu monuments.', image: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&fit=crop', backgroundImage: '', type: 'Heritage', rating: 4.5, visitors: 15000000, price: 7500, category: 'domestic', transportMultiplier: 1.5, inclusions: ['Beach Resort', 'Sclupture Tour', 'Breakfast', 'Guide'], bestTime: 'November to February', bestPlaces: ['Shore Temple', 'Five Rathas', 'Arjunas Penance'], allowedTransport: ['Standard Sedan', 'Luxury SUV'] },
    
    // Domestic - Other States
    { id: 21, name: 'Munnar', location: 'Kerala', description: 'Breathtaking tea plantations and scenic valleys.', image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800&fit=crop', backgroundImage: '', type: 'Hill Station', rating: 4.8, visitors: 5000000, price: 15500, category: 'domestic', transportMultiplier: 2.5, inclusions: ['Resort Stay', 'Hill Trekking', 'Dinner', 'Private SUV'], bestTime: 'September to March', bestPlaces: ['Eravikulam Park', 'Tea Museum', 'Mattupetty Dam'], allowedTransport: ['Standard Sedan', 'Luxury SUV'] },
    { id: 22, name: 'Varanasi', location: 'UP', description: 'The oldest living city in the world on the banks of Ganga.', image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&fit=crop', backgroundImage: '', type: 'Temple', rating: 4.7, visitors: 8000000, price: 12500, category: 'domestic', transportMultiplier: 3.5, inclusions: ['Ghat Stay', 'Boat Ride', 'Ganga Aarti', 'Temple Walk'], bestTime: 'November to February', bestPlaces: ['Kashi Vishwanath', 'Dashashwamedh Ghat', 'Sarnath'], allowedTransport: ['Aeroplane', 'Traveler Bus'] },
    { id: 10, name: 'Goa', location: 'Goa', description: 'A paradise for beach lovers and party enthusiasts.', image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&fit=crop', backgroundImage: '', type: 'Beach', rating: 4.7, visitors: 9000000, price: 18500, category: 'domestic', transportMultiplier: 4.0, inclusions: ['Beach Shack Stay', 'Water Sports', 'Scooter Rental', 'Breakfast'], bestTime: 'November to February', bestPlaces: ['Baga Beach', 'Old Goa', 'Dudhsagar Falls'], allowedTransport: ['Aeroplane', 'Luxury SUV'] },
    { id: 11, name: 'Jaipur', location: 'Rajasthan', description: 'The Pink City known for its royal heritage.', image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&fit=crop', backgroundImage: '', type: 'Heritage', rating: 4.6, visitors: 12000000, price: 16500, category: 'domestic', transportMultiplier: 3.2, inclusions: ['Palace Stay', 'City Tour', 'Fort Visit', 'Breakfast'], bestTime: 'October to March', bestPlaces: ['Amer Fort', 'Hawa Mahal', 'City Palace'], allowedTransport: ['Aeroplane', 'Standard Sedan'] },
    { id: 12, name: 'Manali', location: 'Himachal', description: 'A high-altitude Himalayan resort town.', image: 'https://images.unsplash.com/photo-1593181629936-11c609b8db9b?w=800&fit=crop', backgroundImage: '', type: 'Hill Station', rating: 4.8, visitors: 7000000, price: 21500, category: 'domestic', transportMultiplier: 5.5, inclusions: ['River Side Camp', 'Snow Trek', 'Dinner', 'Private Taxi'], bestTime: 'October to February', bestPlaces: ['Solang Valley', 'Rohtang Pass', 'Hadimba Temple'], allowedTransport: ['Aeroplane', 'Luxury SUV'] },

    // International
    { id: 23, name: 'London', location: 'UK', description: 'A 21st-century city with history stretching back to Roman times.', image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&fit=crop', backgroundImage: '', type: 'Heritage', rating: 4.7, visitors: 20000000, price: 185000, category: 'international', transportMultiplier: 25.0, inclusions: ['4-Star Hotel', 'Bus Pass', 'Breakfast', 'Airport Pickup'], bestTime: 'June to August', bestPlaces: ['London Eye', 'Tower Bridge', 'British Museum'], allowedTransport: ['Aeroplane'] },
    { id: 24, name: 'Singapore', location: 'Asia', description: 'A global financial center with a tropical climate and multicultural population.', image: 'https://saishishirtours.in/wp-content/uploads/2022/12/singapore.webp', backgroundImage: '', type: 'City', rating: 4.8, visitors: 18000000, price: 75000, category: 'international', transportMultiplier: 15.0, inclusions: ['City Hotel', 'Marina Tour', 'Theme Park', 'Sim Card'], bestTime: 'December to June', bestPlaces: ['Sentosa Island', 'Gardens by Bay', 'Universal Studios'], allowedTransport: ['Aeroplane'] },
    { id: 25, name: 'Dubai', location: 'UAE', description: 'Luxury shopping, ultramodern architecture and a lively nightlife scene.', image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&fit=crop', backgroundImage: '', type: 'City', rating: 4.9, visitors: 16000000, price: 85000, category: 'international', transportMultiplier: 18.0, inclusions: ['Luxury Hotel', 'Desert Safari', 'Burj Khalifa Ticket', 'Airport Transfers'], bestTime: 'November to March', bestPlaces: ['Burj Khalifa', 'Dubai Mall', 'Palm Jumeirah'], allowedTransport: ['Aeroplane'] },
    { id: 26, name: 'Paris', location: 'France', description: 'A global center for art, fashion, gastronomy and culture.', image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&fit=crop', backgroundImage: '', type: 'City', rating: 4.7, visitors: 25000000, price: 195000, category: 'international', transportMultiplier: 28.0, inclusions: ['Boutique Hotel', 'Eiffel Tower Tour', 'Seine Cruise', 'Breakfast'], bestTime: 'April to June', bestPlaces: ['Eiffel Tower', 'Louvre Museum', 'Notre Dame'], allowedTransport: ['Aeroplane'] },
    { id: 27, name: 'Bali', location: 'Indonesia', description: 'Known for its forested volcanic mountains, iconic rice paddies, beaches and coral reefs.', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&fit=crop', backgroundImage: '', type: 'Island', rating: 4.8, visitors: 10000000, price: 68000, category: 'international', transportMultiplier: 12.0, inclusions: ['Private Villa', 'Island Tour', 'Dinner', 'Airport Pickup'], bestTime: 'April to October', bestPlaces: ['Ubud', 'Uluwatu Temple', 'Kuta Beach'], allowedTransport: ['Aeroplane'] }
  ];

  private transportOptions: TransportOption[] = [
    { type: 'Aeroplane', icon: '✈️', description: 'Premium flight travel' },
    { type: 'Standard Sedan', icon: '🚗', description: 'Comfortable 4-seater' },
    { type: 'Luxury SUV', icon: '🚙', description: 'Premium 6-seater' },
    { type: 'Traveler Bus', icon: '🚐', description: 'Large group Bus' }
  ];

  private bookings: Booking[] = [];
  private bookingsSubject = new BehaviorSubject<Booking[]>([]);
  public bookings$ = this.bookingsSubject.asObservable();

  constructor() {
    this.generateMockBookings();
  }

  getTransportOptions(): TransportOption[] { return this.transportOptions; }

  private generateMockBookings() {
    const destinations = ['Ooty', 'Munnar', 'Varanasi', 'London', 'Singapore'];
    const statuses: ('Confirmed' | 'Pending' | 'Cancelled')[] = ['Confirmed', 'Pending', 'Cancelled'];
    for (let i = 0; i < 20; i++) {
        const dest = destinations[Math.floor(Math.random() * destinations.length)];
        const destObj = this.destinations.find(d => d.name === dest);
        const price = destObj ? destObj.price : 1000;
        const people = Math.floor(Math.random() * 4) + 1;
        const days = Math.floor(Math.random() * 5) + 2;
        const transport = this.transportOptions[Math.floor(Math.random() * this.transportOptions.length)];
        const amount = price * people;
        this.bookings.push({
            id: `BK-${1000 + i}`,
            destination: dest,
            name: `User ${i}`,
            email: `user${i}@example.com`,
            phone: '1234567890',
            startDate: '2025-03-01',
            endDate: '2025-03-05',
            totalDays: days,
            numberOfPeople: people,
            transportType: transport.type,
            totalAmount: amount,
            specialRequests: '-',
            status: statuses[Math.floor(Math.random() * statuses.length)]
        });
    }
    this.bookingsSubject.next([...this.bookings]);
  }

  getDestinations(): Observable<Destination[]> { return of(this.destinations); }
  getDestinationById(id: number): Observable<Destination | undefined> { return of(this.destinations.find(d => d.id === id)); }
  getDestinationTypes(): string[] { return Array.from(new Set(this.destinations.map(d => d.type))); }

  submitBooking(booking: Booking): Observable<{ success: boolean; message: string; result?: any }> {
    return this.http.get<any>(this.api_url, {
      params: { action: 'booking', ...booking }
    }).pipe(
      map(res => {
        if (res.status === 'success') {
          const newB = { ...booking, id: res.result.bookingId, status: 'Confirmed' as const };
          this.bookings.push(newB);
          this.bookingsSubject.next([...this.bookings]);
          return { success: true, message: 'Success', result: res.result };
        }
        return { success: false, message: 'Failed' };
      }),
      catchError(() => of({ success: false, message: 'Error' }))
    );
  }

  getBookings(): Booking[] { return this.bookings; }

  getRevenueStats(): RevenueStats {
    const stats: RevenueStats = {
      totalRevenue: this.bookings.reduce((sum, b) => sum + b.totalAmount, 0),
      totalBookings: this.bookings.length,
      revenueByDestination: [],
      monthlyRevenue: [],
      statusBreakdown: [],
      mostBooked: null,
      leastBooked: null
    };
    const destMap = new Map<string, { count: number; revenue: number }>();
    this.bookings.forEach(b => {
      const data = destMap.get(b.destination) || { count: 0, revenue: 0 };
      data.count++;
      data.revenue += b.totalAmount;
      destMap.set(b.destination, data);
    });
    stats.revenueByDestination = Array.from(destMap.entries()).map(([name, data]) => ({
      name, count: data.count, revenue: data.revenue, popularity: (data.count / (this.bookings.length || 1)) * 100
    })).sort((a,b) => b.revenue - a.revenue);
    return stats;
  }
}
