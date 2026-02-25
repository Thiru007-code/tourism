import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { TourismService, Destination, Booking } from '../../services/tourism.service';

import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-booking',
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
})
export class BookingComponent implements OnInit {
  bookingForm: FormGroup;
  destinations: Destination[] = [];
  submitting = false;
  bookingSuccess = false;
  successMessage = '';
  bookingData: Booking | null = null;
  recentBookings: Booking[] = [];
  showConfirmModal = false;

  selectedDestination: Destination | null = null;
  totalAmount = 0;
  totalDays = 1;

  private route = inject(ActivatedRoute);
  private notificationService = inject(NotificationService);

  constructor(
    private fb: FormBuilder,
    private tourismService: TourismService,
  ) {
    this.bookingForm = this.fb.group({
      destination: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      numberOfPeople: [1, [Validators.required, Validators.min(1)]],
      specialRequests: [''],
    });

    // Watch for changes to calculate total
    this.bookingForm.valueChanges.subscribe(values => {
      this.calculateTotal();
    });
  }

  ngOnInit(): void {
    window.scrollTo(0, 0);
    // Load destinations
    this.tourismService.getDestinations().subscribe((destinations) => {
      this.destinations = destinations;
      
      this.route.queryParams.subscribe(params => {
        if (params['destination']) {
          this.bookingForm.patchValue({ destination: params['destination'] });
          this.notificationService.info(`Ready to book your trip to ${params['destination']}!`);
        }
      });
    });

    this.recentBookings = this.tourismService.getBookings();
  }

  calculateTotal(): void {
    const destName = this.bookingForm.value.destination;
    const people = this.bookingForm.value.numberOfPeople || 1;
    const start = this.bookingForm.value.startDate;
    const end = this.bookingForm.value.endDate;
    
    // Calculate total days
    if (start && end) {
      const startDate = new Date(start);
      const endDate = new Date(end);
      const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      this.totalDays = diffDays > 0 ? diffDays : 1;
    } else {
      this.totalDays = 1;
    }
    
    this.selectedDestination = this.destinations.find(d => d.name === destName) || null;
    
    if (this.selectedDestination) {
      // Multiply by people AND days for dynamic pricing
      this.totalAmount = this.selectedDestination.price * people * this.totalDays;
    } else {
      this.totalAmount = 0;
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.bookingForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  openConfirmModal(): void {
    if (this.bookingForm.invalid) {
      this.markFormGroupTouched(this.bookingForm);
      this.notificationService.error('Please fix the errors in the form before submitting.');
      return;
    }
    this.showConfirmModal = true;
  }

  closeConfirmModal(): void {
    this.showConfirmModal = false;
  }

  onSubmit(): void {
    this.closeConfirmModal();
    this.submitting = true;

    const booking: Booking = {
      id: 0,
      destination: this.bookingForm.value.destination,
      name: this.bookingForm.value.name,
      email: this.bookingForm.value.email,
      phone: this.bookingForm.value.phone,
      startDate: this.bookingForm.value.startDate,
      endDate: this.bookingForm.value.endDate,
      totalDays: this.totalDays,
      numberOfPeople: this.bookingForm.value.numberOfPeople,
      totalAmount: this.totalAmount,
      specialRequests: this.bookingForm.value.specialRequests,
    };

    this.tourismService.submitBooking(booking).subscribe((response) => {
      this.submitting = false;

      if (response.success) {
        this.bookingData = { ...booking, id: response.result?.bookingId || 'BK' + Date.now() };
        this.successMessage = response.message;
        this.bookingSuccess = true;
        this.recentBookings = this.tourismService.getBookings();
        this.bookingForm.reset({ numberOfPeople: 1 });

        this.notificationService.success('Booking Confirmed! Email sent. ✈️');

        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 100);
      } else {
        this.notificationService.error(response.message || 'Booking failed. Please try again.');
      }
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}
