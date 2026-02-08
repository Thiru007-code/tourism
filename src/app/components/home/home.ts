import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TourismService, Destination } from '../../services/tourism.service';

@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  topDestinations: Destination[] = [];

  constructor(private tourismService: TourismService) {}

  ngOnInit(): void {
    // Get top 4 destinations for featured section
    this.tourismService.getDestinations().subscribe((destinations) => {
      this.topDestinations = destinations.slice(0, 4);
    });
  }
}
