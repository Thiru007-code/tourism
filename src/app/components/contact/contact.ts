import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NotificationService } from '../../services/notification.service';

interface FAQItem {
  id: number;
  question: string;
  answer: string;
}

@Component({
  selector: 'app-contact',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  contactForm: FormGroup;
  submitting = false;
  messageSuccess = false;
  expandedFAQ: number | null = null;
  private notificationService = inject(NotificationService);

  faqItems: FAQItem[] = [
    {
      id: 1,
      question: 'How far in advance should I book my tour?',
      answer:
        'We recommend booking at least 2-4 weeks in advance. However, we can accommodate last-minute bookings based on availability. Early bookings often have better rates.',
    },
    {
      id: 2,
      question: 'What payment methods do you accept?',
      answer:
        'We accept credit cards, debit cards, net banking, UPI, and bank transfers. All payments are secured with SSL encryption.',
    },
    {
      id: 3,
      question: 'What is your cancellation policy?',
      answer:
        'We offer free cancellation up to 7 days before your travel date. Cancellations within 7 days may incur a nominal cancellation fee.',
    },
    {
      id: 4,
      question: 'Do you provide travel insurance?',
      answer:
        'Yes, travel insurance is included in all our tour packages. Additional coverage can be purchased if needed.',
    },
    {
      id: 5,
      question: 'Are there group discounts available?',
      answer:
        'Yes, we offer attractive discounts for group bookings (8+ people). Please contact us directly for group quotes.',
    },
    {
      id: 6,
      question: 'What is included in the tour packages?',
      answer:
        'Our packages include accommodation, local transportation, guided tours, meals (breakfast, lunch, dinner), entry fees, and travel insurance.',
    },
  ];

  constructor(private fb: FormBuilder) {
    this.contactForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      subject: ['', Validators.required],
      message: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.contactForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.contactForm.invalid) {
      this.markFormGroupTouched(this.contactForm);
      this.notificationService.warning('Please complete the contact form correctly.');
      return;
    }

    this.submitting = true;

    // Simulate sending message
    setTimeout(() => {
      this.submitting = false;
      this.messageSuccess = true;
      this.contactForm.reset();
      
      this.notificationService.success('Your message has been sent successfully! We will get back to you soon.');

      // Hide success message after 5 seconds
      setTimeout(() => {
        this.messageSuccess = false;
      }, 5000);
    }, 1500);
  }

  toggleFAQ(id: number): void {
    this.expandedFAQ = this.expandedFAQ === id ? null : id;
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
