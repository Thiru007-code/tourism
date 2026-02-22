import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, Notification } from '../../services/notification.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.html',
  styleUrl: './notification.css',
})
export class NotificationComponent implements OnInit {
  private notificationService = inject(NotificationService);
  notifications$: Observable<Notification[]> = this.notificationService.notifications$;

  ngOnInit(): void {}

  remove(id: number): void {
    this.notificationService.remove(id);
  }

  getTypeClass(type: string): string {
    switch (type) {
      case 'success':
        return 'bg-green-500 text-white shadow-green-200';
      case 'error':
        return 'bg-red-500 text-white shadow-red-200';
      case 'warning':
        return 'bg-yellow-500 text-white shadow-yellow-200';
      case 'info':
      default:
        return 'bg-blue-500 text-white shadow-blue-200';
    }
  }

  getIcon(type: string): string {
    switch (type) {
      case 'success':
        return 'check-circle-fill';
      case 'error':
        return 'exclamation-circle-fill';
      case 'warning':
        return 'exclamation-triangle-fill';
      case 'info':
      default:
        return 'info-circle-fill';
    }
  }
}
