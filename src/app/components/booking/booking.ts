import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TourismService, Destination, Booking } from '../../services/tourism.service';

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

  constructor(
    private fb: FormBuilder,
    private tourismService: TourismService,
  ) {
    this.bookingForm = this.fb.group({
      destination: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      date: ['', Validators.required],
      numberOfPeople: ['', [Validators.required, Validators.min(1), Validators.max(10)]],
      specialRequests: [''],
    });
  }

  ngOnInit(): void {
    // Load destinations for dropdown
    this.tourismService.getDestinations().subscribe((destinations) => {
      this.destinations = destinations;
    });

    // Load recent bookings
    this.recentBookings = this.tourismService.getBookings();
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.bookingForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.bookingForm.invalid) {
      this.markFormGroupTouched(this.bookingForm);
      return;
    }

    this.submitting = true;

    const booking: Booking = {
      id: 0,
      destination: this.bookingForm.value.destination,
      name: this.bookingForm.value.name,
      email: this.bookingForm.value.email,
      phone: this.bookingForm.value.phone,
      date: this.bookingForm.value.date,
      numberOfPeople: this.bookingForm.value.numberOfPeople,
      specialRequests: this.bookingForm.value.specialRequests,
    };

    this.tourismService.submitBooking(booking).subscribe((response) => {
      this.submitting = false;

      if (response.success) {
        this.bookingData = { ...booking, id: this.tourismService.getBookings().length };
        this.successMessage = response.message;
        this.bookingSuccess = true;
        this.recentBookings = this.tourismService.getBookings();
        this.bookingForm.reset();

        // Scroll to success message
        setTimeout(() => {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 100);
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
