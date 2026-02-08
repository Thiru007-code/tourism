import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Destination {
  id: number;
  name: string;
  location: string;
  description: string;
  image: string;
  type: string;
  rating: number;
  visitors: number;
}

export interface Booking {
  id: number;
  destination: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  numberOfPeople: number;
  specialRequests: string;
}

@Injectable({
  providedIn: 'root',
})
export class TourismService {
  private destinations: Destination[] = [
    {
      id: 1,
      name: 'Trichy Temple',
      location: 'Trichy',
      description:
        'The magnificent Ranganathaswamy Temple, one of the most important Hindu temples in South India. Known for its stunning architecture and intricate carvings dating back centuries.',
      image: 'assets/images/trichy.jpg',
      type: 'Temple',
      rating: 4.8,
      visitors: 50000000,
    },
    {
      id: 2,
      name: 'Kodaikanal',
      location: 'Tamil Nadu',
      description:
        'A serene hill station nestled in the Western Ghats mountains. Kodaikanal offers breathtaking natural beauty with its misty lakes, lush forests, and cool climate perfect for a peaceful retreat.',
      image: 'assets/images/kodaikanal.jpg',
      type: 'Hill Station',
      rating: 4.6,
      visitors: 35000000,
    },
    {
      id: 3,
      name: 'Tanjore Temple',
      location: 'Tanjore',
      description:
        'The iconic Brihadishvara Temple, a UNESCO World Heritage Site showcasing magnificent Marathi and South Indian architecture. Famous for its golden dome and intricate stone sculptures.',
      image: 'assets/images/tanjore.jpg',
      type: 'Temple',
      rating: 4.7,
      visitors: 40000000,
    },
    {
      id: 4,
      name: 'Pichavaram Mangrove Forest',
      location: 'Cuddalore District',
      description:
        'A vast mangrove ecosystem covering 1,478 hectares. Experience the unique wildlife sanctuaries in Tamil Nadu with boat rides through the tranquil backwaters and evergreen forests.',
      image: 'assets/images/pichavaram.jpg',
      type: 'Wildlife Sanctuary',
      rating: 4.5,
      visitors: 25000000,
    },
    {
      id: 5,
      name: 'Ooty',
      location: 'Tamil Nadu',
      description:
        'The Queen of Hill Stations, Ooty offers picturesque tea plantations, rolling mountains, and pleasant weather. Perfect for nature lovers and adventure enthusiasts.',
      image: 'assets/images/ooty.jpg',
      type: 'Hill Station',
      rating: 4.4,
      visitors: 30000000,
    },
    {
      id: 6,
      name: 'Yercaud',
      location: 'Salem District',
      description:
        'A hidden gem surrounded by coffee plantations and cardamom forests. Enjoy trekking, boating, and scenic views from this peaceful hill station.',
      image: 'assets/images/yercaud.jpg',
      type: 'Hill Station',
      rating: 4.3,
      visitors: 15000000,
    },
    {
      id: 7,
      name: 'Meenakshi Temple',
      location: 'Madurai',
      description:
        'One of the oldest and most magnificent temples in India with intricate sculptures and towering gopurams. A must-visit pilgrimage site with vibrant spiritual energy.',
      image: 'assets/images/meenakshi.jpg',
      type: 'Temple',
      rating: 4.7,
      visitors: 60000000,
    },
    {
      id: 8,
      name: 'Rameshwaram',
      location: 'Ramanathapuram District',
      description:
        'A sacred pilgrimage destination at the southern tip of India. Known for the Ramanathaswamy Temple and pristine beaches with significant religious importance.',
      image: 'assets/images/rameshwaram.jpg',
      type: 'Temple',
      rating: 4.6,
      visitors: 45000000,
    },
  ];

  private bookings: Booking[] = [];
  private bookingsSubject = new BehaviorSubject<Booking[]>([]);
  public bookings$ = this.bookingsSubject.asObservable();

  constructor() {}

  getDestinations(): Observable<Destination[]> {
    return new Observable((observer) => {
      observer.next(this.destinations);
      observer.complete();
    });
  }

  getDestinationById(id: number): Observable<Destination | undefined> {
    return new Observable((observer) => {
      observer.next(this.destinations.find((d) => d.id === id));
      observer.complete();
    });
  }

  searchDestinations(query: string): Observable<Destination[]> {
    return new Observable((observer) => {
      const filtered = this.destinations.filter(
        (d) =>
          d.name.toLowerCase().includes(query.toLowerCase()) ||
          d.location.toLowerCase().includes(query.toLowerCase()) ||
          d.description.toLowerCase().includes(query.toLowerCase()),
      );
      observer.next(filtered);
      observer.complete();
    });
  }

  filterDestinations(type: string): Observable<Destination[]> {
    return new Observable((observer) => {
      if (type === 'all') {
        observer.next(this.destinations);
      } else {
        const filtered = this.destinations.filter((d) => d.type === type);
        observer.next(filtered);
      }
      observer.complete();
    });
  }

  getDestinationTypes(): string[] {
    const types = new Set(this.destinations.map((d) => d.type));
    return Array.from(types);
  }

  submitBooking(booking: Booking): Observable<{ success: boolean; message: string }> {
    return new Observable((observer) => {
      booking.id = this.bookings.length + 1;
      this.bookings.push(booking);
      this.bookingsSubject.next([...this.bookings]);
      observer.next({
        success: true,
        message: `Booking confirmed for ${booking.destination} on ${booking.date}!`,
      });
      observer.complete();
    });
  }

  getBookings(): Booking[] {
    return this.bookings;
  }
}
