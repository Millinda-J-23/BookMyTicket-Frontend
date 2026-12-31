import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  busOutline,
  arrowBackOutline,
  locationOutline,
  swapHorizontalOutline,
  calendarOutline,
  peopleOutline,
  searchOutline,
  shieldCheckmarkOutline,
  timeOutline, trainOutline } from 'ionicons/icons';

@Component({
  selector: 'app-bus',
  templateUrl: './bus.page.html',
  styleUrls: ['./bus.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonIcon,
    RouterLink
  ]
})
export class BusPage {

  private readonly router = inject(Router);

  from = '';
  to = '';
  date = '';
  passengers = 1;

  minDate = new Date().toLocaleDateString('en-CA');

  constructor() {
    addIcons({arrowBackOutline,trainOutline,locationOutline,swapHorizontalOutline,calendarOutline,peopleOutline,searchOutline,timeOutline,shieldCheckmarkOutline,busOutline});

  }

  swapCities(): void {

    const temp = this.from;
    this.from = this.to;
    this.to = temp;

  }

  searchBuses(): void {

    if (!this.from.trim() || !this.to.trim() || !this.date) {
      alert('Please enter all bus journey details.');
      return;
    }

    if (this.from.trim().toLowerCase() === this.to.trim().toLowerCase()) {
      alert('Boarding and dropping cities cannot be the same.');
      return;
    }

    if (this.date < this.minDate) {
      alert('Please select a valid journey date.');
      return;
    }

    if (this.passengers < 1 || this.passengers > 10) {
      alert('Select between 1 and 10 passengers.');
      return;
    }

    this.router.navigate(['/search-results'], {
      queryParams: {
        travelType: 'bus',
        from: this.from.trim(),
        to: this.to.trim(),
        date: this.date,
        passengers: this.passengers
      }
    });

  }

}
