import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourismService, RevenueStats } from '../../services/tourism.service';

@Component({
  selector: 'app-revenue',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './revenue.html',
  styleUrls: ['./revenue.css']
})
export class RevenueComponent implements OnInit {
  private tourismService = inject(TourismService);
  stats?: RevenueStats;

  ngOnInit() {
    this.stats = this.tourismService.getRevenueStats();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  getPercentage(value: number, total: number): number {
    return total > 0 ? (value / total) * 100 : 0;
  }
}
