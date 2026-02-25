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
  price: number;
  category: 'domestic' | 'international';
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
  totalAmount: number;
  specialRequests: string;
}

@Injectable({
  providedIn: 'root',
})
export class TourismService {
  private http = inject(HttpClient);
  private api_url = 'https://script.google.com/macros/s/AKfycbx2chC1GgNDpNVlZPW0TbkJ9Fd_S09S8HxqAbFqWvhuoU5j5WIH0dN0VhvXfepZ1Ihx/exec';

  private destinations: Destination[] = [
    {
      id: 5,
      name: 'Ooty',
      location: 'Tamil Nadu',
      description:
        'The Queen of Hill Stations, Ooty offers picturesque tea plantations, rolling mountains, and pleasant weather. Perfect for nature lovers and adventure enthusiasts.',
      image: 'https://blog.rideally.com/wp-content/uploads/2022/05/Ooty.jpg',
      backgroundImage: 'https://blog.rideally.com/wp-content/uploads/2022/05/Ooty.jpg',
      type: 'Hill Station',
      rating: 4.8,
      visitors: 30000000,
      price: 5000,
      category: 'domestic',
    },
    {
      id: 21,
      name: 'Munnar',
      location: 'Kerala, India',
      description: 'Stunning tea plantations and rolling hills in the Western Ghats.',
      image: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=800&fit=crop',
      backgroundImage: 'https://images.unsplash.com/photo-1593693397690-362cb9666fc2?w=1600&h=800&fit=crop',
      type: 'Hill Station',
      rating: 4.8,
      visitors: 5000000,
      price: 4000,
      category: 'domestic',
    },
    {
      id: 22,
      name: 'Varanasi',
      location: 'Uttar Pradesh, India',
      description: 'One of the oldest living cities in the world, famous for Gange river ghats.',
      image: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=800&fit=crop',
      backgroundImage: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1600&h=800&fit=crop',
      type: 'Temple',
      rating: 4.7,
      visitors: 8000000,
      price: 1200,
      category: 'domestic',
    },
    {
      id: 1,
      name: 'Trichy Temple',
      location: 'Trichy',
      description:
        'The magnificent Ranganathaswamy Temple, one of the most important Hindu temples in South India. Known for its stunning architecture and intricate carvings dating back centuries.',
      image: 'https://c9admin.cottage9.com/uploads/2329/Ranganathaswamy-Temple-Srirangam.jpg',
      backgroundImage: 'assets/images/bg-trichy-temple.jpg',
      type: 'Temple',
      rating: 4.8,
      visitors: 50000000,
      price: 500,
      category: 'domestic',
    },
    {
      id: 2,
      name: 'Kodaikanal',
      location: 'Tamil Nadu',
      description:
        'A serene hill station nestled in the Western Ghats mountains. Kodaikanal offers breathtaking natural beauty with its misty lakes, lush forests, and cool climate perfect for a peaceful retreat.',
      image:
        'https://imgcld.yatra.com/ytimages/image/upload/t_yt_blog_c_fill_q_auto:good_f_auto_w_800_h_500/v1527667303/Kodaikanal_Blog99_1527665982.jpg',
      backgroundImage: 'assets/images/bg-kodaikanal-mountains.jpg',
      type: 'Hill Station',
      rating: 4.6,
      visitors: 35000000,
      price: 4500,
      category: 'domestic',
    },
    {
      id: 3,
      name: 'Tanjore Temple',
      location: 'Tanjore',
      description:
        'The iconic Brihadishvara Temple, a UNESCO World Heritage Site showcasing magnificent Marathi and South Indian architecture. Famous for its golden dome and intricate stone sculptures.',
      image: 'https://www.templewalks.com/wp-content/uploads/2025/06/Brihadeeswarar-temple.png',
      backgroundImage: 'assets/images/bg-tanjore-dome.jpg',
      type: 'Temple',
      rating: 4.7,
      visitors: 40000000,
      price: 400,
      category: 'domestic',
    },
    {
      id: 4,
      name: 'Pichavaram Mangrove Forest',
      location: 'Cuddalore District',
      description:
        'A vast mangrove ecosystem covering 1,478 hectares. Experience the unique wildlife sanctuaries in Tamil Nadu with boat rides through the tranquil backwaters and evergreen forests.',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRP1BeSZE-nfM1vDpITEymhy9tLu55SkP8ZzQ&s',
      backgroundImage: 'assets/images/bg-pichavaram-wildlife.jpg',
      type: 'Wildlife Sanctuary',
      rating: 4.5,
      visitors: 25000000,
      price: 800,
      category: 'domestic',
    },
    {
      id: 6,
      name: 'Yercaud',
      location: 'Salem District',
      description:
        'A hidden gem surrounded by coffee plantations and cardamom forests. Enjoy trekking, boating, and scenic views from this peaceful hill station.',
      image: 'https://www.trawell.in/admin/images/upload/118127931Yercaud_Kiliyur_Falls_Main.jpg',
      backgroundImage: 'assets/images/bg-yercaud-forest.jpg',
      type: 'Hill Station',
      rating: 4.3,
      visitors: 15000000,
      price: 3500,
      category: 'domestic',
    },
    {
      id: 7,
      name: 'Meenakshi Temple',
      location: 'Madurai',
      description:
        'One of the oldest and most magnificent temples in India with intricate sculptures and towering gopurams. A must-visit pilgrimage site with vibrant spiritual energy.',
      image:
        'https://www.archidust.com/blog/wp-content/uploads/2025/10/meenakshi-temple-in-Madurai-scaled.webp',
      backgroundImage: 'assets/images/bg-meenakshi-grand.jpg',
      type: 'Temple',
      rating: 4.7,
      visitors: 60000000,
      price: 300,
      category: 'domestic',
    },
    {
      id: 8,
      name: 'Rameshwaram',
      location: 'Ramanathapuram District',
      description:
        'A sacred pilgrimage destination at the southern tip of India. Known for the Ramanathaswamy Temple and pristine beaches with significant religious importance.',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThAudGgleqp9gAPFAY5nbibxVNGAJ7CHmtuw&s',
      backgroundImage: 'assets/images/bg-rameshwaram-beach.jpg',
      type: 'Temple',
      rating: 4.6,
      visitors: 45000000,
      price: 600,
      category: 'domestic',
    },
    {
      id: 9,
      name: 'Mahabalipuram',
      location: 'Chennai Coast',
      description:
        'Ancient port town known for shore temples and rock-cut monuments, UNESCO site with beautiful coastline.',
      image:
        'https://images.travelandleisureasia.com/wp-content/uploads/sites/2/2025/04/02154852/Mahabalipuram-tourist-places-FI-1600x900.jpg',
      backgroundImage: 'assets/images/bg-mahabalipuram-coast.jpg',
      type: 'Heritage',
      rating: 4.6,
      visitors: 18000000,
      price: 800,
      category: 'domestic',
    },
    {
      id: 10,
      name: 'Taj Mahal',
      location: 'Agra, Uttar Pradesh',
      description:
        'Iconic white marble mausoleum built by Mughal emperor Shah Jahan, symbol of love and UNESCO World Heritage Site.',
      image:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/500px-Taj_Mahal_%28Edited%29.jpeg',
      backgroundImage: 'assets/images/bg-taj-mahal-icon.jpg',
      type: 'Heritage',
      rating: 4.9,
      visitors: 7000000,
      price: 1500,
      category: 'domestic',
    },
    {
      id: 11,
      name: 'Kerala Backwaters',
      location: 'Alappuzha, Kerala',
      description: 'Network of canals and lagoons famous for houseboat cruises and natural beauty.',
      image: 'https://www.keralaholidays.com/uploads/tourpackages/main/wwww.jpg',
      backgroundImage: 'assets/images/bg-kerala-lagoon.jpg',
      type: 'Nature',
      rating: 4.7,
      visitors: 6000000,
      price: 6000,
      category: 'domestic',
    },
    {
      id: 12,
      name: 'Mysore Palace',
      location: 'Mysuru, Karnataka',
      description:
        'Grand royal palace known for Indo-Saracenic architecture and Dasara celebrations.',
      image: 'https://bangalore247.in/wp-content/uploads/2021/03/Mysore-Palace-1280x720.jpg',
      backgroundImage: 'assets/images/bg-mysore-royal.jpg',
      type: 'Heritage',
      rating: 4.7,
      visitors: 6500000,
      price: 200,
      category: 'domestic',
    },
    {
      id: 13,
      name: 'Goa Beaches',
      location: 'Goa',
      description: 'Famous for sandy beaches, nightlife, Portuguese heritage, and water sports.',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSr503NuFoj1-42nRSzRFxx369sMNkTgoeI7A&s',
      backgroundImage: 'assets/images/bg-goa-sunset.jpg',
      type: 'Beach',
      rating: 4.5,
      visitors: 8500000,
      price: 3500,
      category: 'domestic',
    },
    {
      id: 14,
      name: 'Hampi',
      location: 'Karnataka',
      description:
        'Ruins of the Vijayanagara Empire with ancient temples and stone monuments, UNESCO site.',
      image:
        'https://www.soil2soulexpeditions.com/admin/public/images/blog/image_file/123/The-Sacred-Landscape-of-Hampi.jpg',
      backgroundImage: 'assets/images/bg-hampi-monuments.jpg',
      type: 'Heritage',
      rating: 4.8,
      visitors: 1200000,
      price: 500,
      category: 'domestic',
    },
    {
      id: 15,
      name: 'Varkala Beach',
      location: 'Thiruvananthapuram, Kerala',
      description:
        'Unique cliff-side beach known for stunning sunsets, natural springs, and peaceful vibe.',
      image:
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQv5OD5IKWnUL1wBy2sd67rUpdn2FzvStpLvg&s',
      backgroundImage: 'assets/images/bg-varkala-cliffs.jpg',
      type: 'Beach',
      rating: 4.6,
      visitors: 2200000,
      price: 2800,
      category: 'domestic',
    },

    {
      id: 23,
      name: 'London, UK',
      location: 'Europe',
      description: 'Historical landmarks like Big Ben and Tower Bridge combined with modern vibes.',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&fit=crop',
      backgroundImage: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1600&h=800&fit=crop',
      type: 'Heritage',
      rating: 4.7,
      visitors: 20000000,
      price: 135000,
      category: 'international',
    },
    {
      id: 24,
      name: 'Singapore',
      location: 'Southeast Asia',
      description: 'The Garden City, famous for Marina Bay Sands and amazing street food.',
      image: 'https://saishishirtours.in/wp-content/uploads/2022/12/singapore.webp',
      backgroundImage: 'https://saishishirtours.in/wp-content/uploads/2022/12/singapore.webp',
      type: 'City',
      rating: 4.8,
      visitors: 18000000,
      price: 75000,
      category: 'international',
    },
    {
      id: 16,
      name: 'Paris, France',
      location: 'Europe',
      description: 'The City of Light, home to the Eiffel Tower, Louvre Museum, and romantic streets.',
      image: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&fit=crop',
      backgroundImage: '',
      type: 'Heritage',
      rating: 4.9,
      visitors: 30000000,
      price: 150000,
      category: 'international',
    },
    {
      id: 17,
      name: 'Dubai, UAE',
      location: 'Middle East',
      description: 'Modern luxury, Burj Khalifa, desert safaris, and world-class shopping.',
      image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&fit=crop',
      backgroundImage: '',
      type: 'City',
      rating: 4.8,
      visitors: 16000000,
      price: 85000,
      category: 'international',
    },
    {
      id: 18,
      name: 'Bali, Indonesia',
      location: 'Southeast Asia',
      description: 'Island of gods, famous for tropical beaches, lush rice terraces, and temples.',
      image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800&fit=crop',
      backgroundImage: '',
      type: 'Beach',
      rating: 4.7,
      visitors: 7000000,
      price: 65000,
      category: 'international',
    },
    {
      id: 19,
      name: 'Swiss Alps, Switzerland',
      location: 'Europe',
      description: 'Breathtaking mountains, chocolate, watches, and world-class ski resorts.',
      image: 'https://media.assettype.com/outlooktraveller%2Fimport%2Foutlooktraveller%2Fpublic%2Fuploads%2Farticles%2Fexplore%2FDepositphotos_66016481_S.jpg?w=1024&auto=format%2Ccompress&fit=max',
      backgroundImage: '',
      type: 'Hill Station',
      rating: 4.9,
      visitors: 12000000,
      price: 180000,
      category: 'international',
    },
    {
      id: 20,
      name: 'Tokyo, Japan',
      location: 'East Asia',
      description: 'Unique blend of ancient tradition and futuristic technology, amazing food and culture.',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&fit=crop',
      backgroundImage: '',
      type: 'City',
      rating: 4.8,
      visitors: 10000000,
      price: 120000,
      category: 'international',
    },

  ];

  private bookings: Booking[] = [];
  private bookingsSubject = new BehaviorSubject<Booking[]>([]);
  public bookings$ = this.bookingsSubject.asObservable();

  constructor() {}

  getDestinations(): Observable<Destination[]> {
    return of(this.destinations);
  }

  getDestinationById(id: number): Observable<Destination | undefined> {
    return of(this.destinations.find((d) => d.id === id));
  }

  submitBooking(booking: Booking): Observable<{ success: boolean; message: string; result?: any }> {
    return this.http.get<any>(this.api_url, {
      params: {
        action: 'booking',
        name: booking.name,
        email: booking.email,
        destination: booking.destination,
        startDate: booking.startDate,
        endDate: booking.endDate,
        totalDays: booking.totalDays.toString(),
        people: booking.numberOfPeople.toString(),
        totalAmount: booking.totalAmount.toString(),
        requests: booking.specialRequests || '-'
      }
    }).pipe(
      map(res => {
        if (res.status === 'success') {
          const newBooking = { ...booking, id: res.result.bookingId };
          this.bookings.push(newBooking);
          this.bookingsSubject.next([...this.bookings]);
          return { success: true, message: res.message, result: res.result };
        }
        return { success: false, message: res.message };
      }),
      catchError(err => {
        console.error('Booking error:', err);
        return of({ success: false, message: 'Booking failed. Please check your connection.' });
      })
    );
  }

  searchDestinations(query: string): Observable<Destination[]> {
    const filtered = this.destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.location.toLowerCase().includes(query.toLowerCase()) ||
        d.description.toLowerCase().includes(query.toLowerCase()),
    );
    return of(filtered);
  }

  filterDestinations(type: string): Observable<Destination[]> {
    if (type === 'all') {
      return of(this.destinations);
    } else {
      const filtered = this.destinations.filter((d) => d.type === type);
      return of(filtered);
    }
  }

  getDestinationTypes(): string[] {
    const types = new Set(this.destinations.map((d) => d.type));
    return Array.from(types);
  }

  filterDestinationsByPrice(minPrice: number, maxPrice?: number): Observable<Destination[]> {
    const filtered = this.destinations.filter((d) => {
      if (maxPrice) {
        return d.price >= minPrice && d.price <= maxPrice;
      }
      return d.price >= minPrice;
    });
    return of(filtered);
  }

  getPriceRanges(): string[] {
    return ['all', '0-500', '500-1000', '1000-2000', '2000-5000', '5000+'];
  }

  getBookings(): Booking[] {
    return this.bookings;
  }
}
