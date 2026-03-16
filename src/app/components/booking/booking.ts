import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { TourismService, Destination, Booking, TransportOption } from '../../services/tourism.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-booking',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './booking.html',
  styleUrl: './booking.css',
})
export class BookingComponent implements OnInit {
  bookingForm: FormGroup;
  destinations: Destination[] = [];
  transportOptions: TransportOption[] = [];
  filteredTransportOptions: TransportOption[] = [];
  submitting = false;
  bookingSuccess = false;
  successMessage = '';
  bookingData: Booking | null = null;
  recentBookings: Booking[] = [];
  showConfirmModal = false;

  selectedDestination: Destination | null = null;
  selectedTransport: TransportOption | null = null;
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
      transportType: ['Standard Sedan', Validators.required],
      specialRequests: [''],
    });

    this.bookingForm.valueChanges.subscribe(() => {
      this.calculateTotal();
    });
  }

  ngOnInit(): void {
    window.scrollTo(0, 0);
    this.transportOptions = this.tourismService.getTransportOptions();
    
    this.tourismService.getDestinations().subscribe((destinations) => {
      this.destinations = destinations;
      this.route.queryParams.subscribe(params => {
        if (params['destination']) {
          this.bookingForm.patchValue({ destination: params['destination'] });
        }
        this.calculateTotal(); // Ensure calculation happens after designations and params are ready
      });
    });

    this.recentBookings = this.tourismService.getBookings();
  }

  calculateTotal(): void {
    const formValues = this.bookingForm.getRawValue();
    const destName = formValues.destination;
    const people = formValues.numberOfPeople || 1;
    const start = formValues.startDate;
    const end = formValues.endDate;
    const tType = formValues.transportType;
    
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
    
    // Update transport options based on destination
    if (this.selectedDestination) {
      this.filteredTransportOptions = this.transportOptions.filter(t => 
        this.selectedDestination?.allowedTransport.includes(t.type)
      );
      
      // If current selected transport is not allowed, pick the first one from allowed list
      if (!this.selectedDestination.allowedTransport.includes(tType) && this.filteredTransportOptions.length > 0) {
        this.bookingForm.patchValue({ transportType: this.filteredTransportOptions[0].type }, { emitEvent: false });
        this.selectedTransport = this.filteredTransportOptions[0];
      } else {
        this.selectedTransport = this.transportOptions.find(t => t.type === tType) || null;
      }
    } else {
      this.filteredTransportOptions = [];
      this.selectedTransport = null;
    }

    if (this.selectedDestination) {
      this.totalAmount = this.selectedDestination.price * (people || 1) * this.totalDays;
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
      this.notificationService.error('Please fix the errors in the form.');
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

    const values = this.bookingForm.getRawValue();
    const booking: Booking = {
      id: 0,
      destination: values.destination,
      name: values.name,
      email: values.email,
      phone: values.phone,
      startDate: values.startDate,
      endDate: values.endDate,
      totalDays: this.totalDays,
      numberOfPeople: values.numberOfPeople,
      transportType: values.transportType,
      totalAmount: this.totalAmount,
      specialRequests: values.specialRequests,
    };

    this.tourismService.submitBooking(booking).subscribe((response) => {
      this.submitting = false;
      if (response.success) {
        this.bookingData = { ...booking, id: response.result?.bookingId || 'BK' + Date.now() };
        this.successMessage = response.message;
        this.bookingSuccess = true;
        this.recentBookings = this.tourismService.getBookings();
        this.bookingForm.reset({ numberOfPeople: 1, transportType: 'Standard Sedan' });
        this.notificationService.success('Booking Confirmed! ✈️');
        setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
      } else {
        this.notificationService.error(response.message || 'Booking failed.');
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
