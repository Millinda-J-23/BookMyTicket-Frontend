import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import {
  IonContent,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  busOutline,
  checkmarkCircle,
  checkmarkCircleOutline,
  personOutline,
  ticketOutline,
  walletOutline,
  arrowBackOutline,
  arrowForwardOutline,
  receiptOutline, informationCircleOutline, arrowUpOutline, cartOutline, calendarOutline, timeOutline, peopleOutline, shieldCheckmarkOutline } from 'ionicons/icons';

import {
  ApiService,
  type BookingData,
  type PassengerGender
} from '../services/api';

@Component({
  selector: 'app-busbooking',
  templateUrl: './busbooking.page.html',
  styleUrls: ['./busbooking.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonIcon,
    RouterLink
  ]
})
export class BusbookingPage {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private apiService = inject(ApiService);

  // BUS DETAILS

  airline = '';
  flightNumber = '';

  departure = '';
  arrival = '';
  duration = '';

  from = '';
  to = '';
  date = '';

  passengers = 1;
  travelClass = 'AC Sleeper';

  price = 0;
  seatsAvailable = 0;

  get operator(): string {
    return this.airline;
  }

  get busNumber(): string {
    return this.flightNumber;
  }

  get busType(): string {
    return this.travelClass;
  }

  get isSubmitting(): boolean {
    return this.isSaving;
  }

  // PASSENGER DETAILS

  passengerName = '';
  age: number | null = null;
  gender: PassengerGender | '' = '';
  email = '';
  phone = '';

  // BOOKING STATUS

  currentStep = 1;
  bookingConfirmed = false;
  isSaving = false;

  // SEAT SELECTION

  selectedSeats: string[] = [];

  bookedSeats: string[] = [
    '1B', '2C', '3A', '3F',
    '4D', '5B', '6E', '7C'
  ];

  seatRows = Array.from(
    { length: 8 },
    (_, index) => index + 1
  );

  seatColumns = ['A', 'B', 'C', 'D', 'E', 'F'];

  constructor() {

    addIcons({busOutline,arrowBackOutline,personOutline,ticketOutline,receiptOutline,informationCircleOutline,arrowForwardOutline,arrowUpOutline,checkmarkCircleOutline,checkmarkCircle,cartOutline,calendarOutline,timeOutline,peopleOutline,walletOutline,shieldCheckmarkOutline});

    // GET DATA FROM SEARCH RESULTS

    this.route.queryParamMap.subscribe(params => {

      this.airline = params.get('operator') || '';

      this.flightNumber = params.get('busNumber') || '';

      this.departure = params.get('departure') || '';

      this.arrival = params.get('arrival') || '';

      this.duration = params.get('duration') || '';

      this.from = params.get('from') || '';

      this.to = params.get('to') || '';

      this.date = params.get('date') || '';

      this.passengers = Math.max(
        1,
        Number(params.get('passengers') || 1)
      );

      this.travelClass =
        params.get('busType') || 'AC Sleeper';

      this.price = Number(params.get('price') || 0);

      this.seatsAvailable = Number(
        params.get('seatsAvailable') || 0
      );

      this.selectedSeats = [];
      this.currentStep = 1;
      this.bookingConfirmed = false;

    });

  }

  // TOTAL PRICE

  get totalPrice(): number {
    return this.price * this.passengers;
  }

  // VALIDATE PASSENGER DETAILS

  validatePassengerDetails(): boolean {

    if (
      !this.from.trim() ||
      !this.to.trim() ||
      !this.passengerName.trim() ||
      this.age === null ||
      !this.gender ||
      !this.email.trim() ||
      !this.phone.trim()
    ) {

      alert('Please fill in all passenger details.');

      return false;
    }

    if (
      this.from.trim().toLowerCase() ===
      this.to.trim().toLowerCase()
    ) {

      alert('Departure and destination must be different.');

      return false;
    }

    if (this.age < 1 || this.age > 120) {

      alert('Please enter a valid age.');

      return false;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email.trim())) {

      alert('Please enter a valid email address.');

      return false;
    }

    if (!/^\d{10}$/.test(this.phone.trim())) {

      alert('Please enter a valid 10-digit phone number.');

      return false;
    }

    return true;
  }

  // NEXT STEP

  nextStep(): void {

    if (this.currentStep === 1) {

      if (!this.validatePassengerDetails()) {
        return;
      }

      if (
        this.seatsAvailable > 0 &&
        this.passengers > this.seatsAvailable
      ) {

        alert('Not enough seats available.');

        return;
      }

      this.currentStep = 2;

      return;
    }

    if (this.currentStep === 2) {

      if (this.selectedSeats.length !== this.passengers) {

        alert(
          `Please select ${this.passengers} seats before continuing.`
        );

        return;
      }

      this.currentStep = 3;

      return;
    }
  }

  // PREVIOUS STEP

  previousStep(): void {

    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  // SEAT SELECTION

  toggleSeat(seat: string): void {

    if (this.bookedSeats.includes(seat)) {
      return;
    }

    if (this.selectedSeats.includes(seat)) {

      this.selectedSeats = this.selectedSeats.filter(
        selected => selected !== seat
      );

      return;
    }

    if (this.selectedSeats.length >= this.passengers) {

      alert(`You can select only ${this.passengers} seats.`);

      return;
    }

    this.selectedSeats = [
      ...this.selectedSeats,
      seat
    ];
  }

  // CHECK SEAT STATUS

  getSeatStatus(seat: string): string {

    if (this.bookedSeats.includes(seat)) {
      return 'booked';
    }

    if (this.selectedSeats.includes(seat)) {
      return 'selected';
    }

    return 'available';
  }

  // SAVE BUS BOOKING TO DJANGO

  confirmBooking(): void {

    if (this.isSaving || this.currentStep !== 3) {
      return;
    }

    if (!this.validatePassengerDetails()) {

      this.currentStep = 1;

      return;
    }

    if (this.selectedSeats.length !== this.passengers) {

      this.currentStep = 2;

      alert(`Please select ${this.passengers} seats.`);

      return;
    }

    if (
      !this.airline ||
      !this.flightNumber ||
      !this.date ||
      !Number.isFinite(this.price) ||
      this.price <= 0
    ) {

      alert(
        'Bus information is missing. Please search for your bus again.'
      );

      return;
    }

    // DATA SENT TO DJANGO

    const bookingData: BookingData = {

      transport_type: 'bus',

      transport_name: this.airline,

      transport_number: this.flightNumber,

      from_city: this.from.trim(),

      to_city: this.to.trim(),

      journey_date: this.date,

      departure: this.departure,

      arrival: this.arrival,

      duration: this.duration,

      travel_class: this.travelClass,

      passenger_name: this.passengerName.trim(),

      age: this.age!,

      gender: this.gender as PassengerGender,

      email: this.email.trim(),

      phone: this.phone.trim(),

      passengers: this.passengers,

      selected_seats: [
        ...this.selectedSeats
      ],

      price: this.price

    };

    this.isSaving = true;

    console.log(
      'Sending bus booking to Django:',
      bookingData
    );

    // SAVE THROUGH API

    this.apiService.saveBooking(bookingData).subscribe({

      next: (response) => {

        console.log(
          'Bus booking saved successfully:',
          response
        );

        this.isSaving = false;

        this.bookingConfirmed = true;

        void this.router.navigate(['/cart']);

      },

      error: (error) => {

        console.error(
          'Bus booking failed:',
          error
        );

        this.isSaving = false;

        if (
          error.error &&
          typeof error.error === 'object'
        ) {

          const messages = Object.entries(
            error.error
          ).map(([field, message]) => {

            return `${field}: ${
              Array.isArray(message)
                ? message.join(', ')
                : message
            }`;

          }).join('\n');

          alert(
            messages ||
            'Unable to save your bus booking.'
          );

        } else {

          alert(
            'Unable to save your bus booking. Please check whether Django is running.'
          );

        }
      }
    });
  }
}
