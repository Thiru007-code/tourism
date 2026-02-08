import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TourismService, Destination } from '../../services/tourism.service';

@Component({
  selector: 'app-destinations',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './destinations.html',
  styleUrl: './destinations.css',
})
export class Destinations implements OnInit {
  allDestinations: Destination[] = [];
  filteredDestinations: Destination[] = [];
  destinationTypes: string[] = [];
  searchQuery: string = '';
  selectedType: string = 'all';
  expandedId: number | null = null;

  constructor(private tourismService: TourismService) {}

  ngOnInit(): void {
    // Load all destinations
    this.tourismService.getDestinations().subscribe((destinations) => {
      this.allDestinations = destinations;
      this.filteredDestinations = destinations;
    });

    // Load destination types
    this.destinationTypes = this.tourismService.getDestinationTypes();
  }

  onSearch(): void {
    this.filterDestinations();
  }

  onFilter(): void {
    this.filterDestinations();
  }

  filterDestinations(): void {
    let results = this.allDestinations;

    // Apply search filter
    if (this.searchQuery.trim()) {
      results = results.filter(
        (d) =>
          d.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          d.location.toLowerCase().includes(this.searchQuery.toLowerCase()),
      );
    }

    // Apply type filter
    if (this.selectedType !== 'all') {
      results = results.filter((d) => d.type === this.selectedType);
    }

    this.filteredDestinations = results;
  }

  toggleDetails(id: number): void {
    this.expandedId = this.expandedId === id ? null : id;
  }
}
