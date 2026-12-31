import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import {
  AlertController,
  IonContent,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  trainOutline,
  checkmarkCircleOutline,
  personOutline,
  gridOutline,
  walletOutline,
  arrowBackOutline,
  receiptOutline,
  ticketOutline,
  calendarOutline,
  timeOutline,
  briefcaseOutline,
  informationCircleOutline,
  arrowForwardOutline,
  arrowUpOutline,
  cartOutline
} from 'ionicons/icons';

import {
  ApiService,
  type BookingData,
  type PassengerGender
} from '../services/api';

@Component({
  selector: 'app-trainbooking',

  templateUrl: './trainbooking.page.html',

  styleUrls: ['./trainbooking.page.scss'],

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon
  ]
})
export class TrainbookingPage {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);
  private readonly alertController = inject(AlertController);


  // =====================================
  // TRAIN DETAILS
  // =====================================

  trainName = '';
  trainNumber = '';

  departure = '';
  arrival = '';
  duration = '';

  from = '';
  to = '';
  date = '';

  passengers = 1;

  trainType = 'Sleeper';

  price = 0;

  seatsAvailable = 0;


  // =====================================
  // PASSENGER DETAILS
  // =====================================

  passengerName = '';

  age: number | null = null;

  gender: PassengerGender | '' = '';

  email = '';

  phone = '';


  // =====================================
  // BOOKING STATUS
  // =====================================

  currentStep = 1;

  bookingConfirmed = false;

  isSaving = false;


  // =====================================
  // SEAT DETAILS
  // =====================================

  selectedSeats: string[] = [];

  bookedSeats: string[] = [
    '1B',
    '2C',
    '3A',
    '3F',
    '4D',
    '5B',
    '6E',
    '7C'
  ];

  seatRows: number[] = [
    1, 2, 3, 4, 5, 6, 7, 8
  ];

  seatColumns: string[] = [
    'A', 'B', 'C', 'D', 'E', 'F'
  ];


  // =====================================
  // CONSTRUCTOR
  // =====================================

  constructor() {

    addIcons({

      trainOutline,

      checkmarkCircleOutline,

      personOutline,

      gridOutline,

      walletOutline,

      arrowBackOutline,

      receiptOutline,

      ticketOutline,

      calendarOutline,

      timeOutline,

      briefcaseOutline,

      informationCircleOutline,

      arrowForwardOutline,

      arrowUpOutline,

      cartOutline

    });

    this.route.queryParamMap.subscribe(params => {

      this.trainName =
        params.get('trainName') || '';

      this.trainNumber =
        params.get('trainNumber') || '';

      this.departure =
        params.get('departure') || '';

      this.arrival =
        params.get('arrival') || '';

      this.duration =
        params.get('duration') || '';

      this.from =
        params.get('from') || '';

      this.to =
        params.get('to') || '';

      this.date =
        params.get('date') || '';


      // =====================================
      // PASSENGER COUNT
      // =====================================

      const passengerCount = Number(
        params.get('passengers') || 1
      );

      this.passengers =
        Number.isInteger(passengerCount)
          ? Math.min(
              6,
              Math.max(1, passengerCount)
            )
          : 1;


      // =====================================
      // TRAIN CLASS
      // =====================================

      this.trainType =
        params.get('trainType') || 'Sleeper';


      // =====================================
      // TICKET PRICE
      // =====================================

      this.price = Number(
        params.get('price') || 0
      );


      // =====================================
      // AVAILABLE SEATS
      // =====================================

      this.seatsAvailable = Number(
        params.get('seatsAvailable') || 0
      );


      // =====================================
      // RESET BOOKING
      // =====================================

      this.selectedSeats = [];

      this.currentStep = 1;

      this.bookingConfirmed = false;

    });

  }


  // =====================================
  // TOTAL PRICE
  // =====================================

  get totalPrice(): number {

    return this.price * this.passengers;

  }


  // =====================================
  // PASSENGER VALIDATION
  // =====================================

  validatePassenger(): boolean {

    // Passenger name

    if (!this.passengerName.trim()) {

      void this.showAlert(
        'Please enter passenger name.'
      );

      return false;

    }


    // Passenger age

    if (
      this.age === null ||
      !Number.isInteger(this.age) ||
      this.age < 1 ||
      this.age > 120
    ) {

      void this.showAlert(
        'Please enter a valid age between 1 and 120.'
      );

      return false;

    }


    // Passenger gender

    if (
      this.gender !== 'Male' &&
      this.gender !== 'Female' &&
      this.gender !== 'Other'
    ) {

      void this.showAlert(
        'Please select passenger gender.'
      );

      return false;

    }


    // Email validation

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(this.email.trim())
    ) {

      void this.showAlert(
        'Please enter a valid email address.'
      );

      return false;

    }


    // Phone validation

    const phonePattern = /^\d{10}$/;

    if (
      !phonePattern.test(this.phone.trim())
    ) {

      void this.showAlert(
        'Please enter a valid 10-digit phone number.'
      );

      return false;

    }

    return true;

  }


  // =====================================
  // TRAIN DETAILS VALIDATION
  // =====================================

  private validateTrainDetails(): boolean {

    if (

      !this.trainName.trim() ||

      !this.trainNumber.trim() ||

      !this.from.trim() ||

      !this.to.trim() ||

      !this.date ||

      !this.departure ||

      !this.arrival ||

      !this.duration ||

      !Number.isFinite(this.price) ||

      this.price <= 0

    ) {

      void this.showAlert(
        'Train details are missing or invalid. Please return to the dashboard and search again.'
      );

      return false;

    }

    return true;

  }


  // =====================================
  // CONTINUE TO SEAT SELECTION
  // =====================================

  continueToSeats(): void {

    if (!this.validatePassenger()) {
      return;
    }

    if (!this.validateTrainDetails()) {
      return;
    }


    // Calculate available demo seats

    const availableGridSeats =

      this.seatRows.length *

      this.seatColumns.length -

      this.bookedSeats.length;


    if (
      this.passengers > availableGridSeats
    ) {

      void this.showAlert(
        'Not enough seats are available.'
      );

      return;

    }


    // Check available train seats

    if (

      this.seatsAvailable > 0 &&

      this.passengers > this.seatsAvailable

    ) {

      void this.showAlert(
        'Not enough train seats are available.'
      );

      return;

    }

    this.currentStep = 2;

  }


  // =====================================
  // CHECK BOOKED SEAT
  // =====================================

  isSeatBooked(seat: string): boolean {

    return this.bookedSeats.includes(seat);

  }


  // =====================================
  // CHECK SELECTED SEAT
  // =====================================

  isSeatSelected(seat: string): boolean {

    return this.selectedSeats.includes(seat);

  }


  // =====================================
  // GET SEAT STATUS
  // =====================================

  getSeatStatus(

    seat: string

  ): 'booked' | 'selected' | 'available' {

    if (this.isSeatBooked(seat)) {

      return 'booked';

    }

    if (this.isSeatSelected(seat)) {

      return 'selected';

    }

    return 'available';

  }


  // =====================================
  // SELECT / DESELECT SEAT
  // =====================================

  toggleSeat(seat: string): void {

    // Prevent selection during saving

    if (

      this.isSaving ||

      this.bookingConfirmed ||

      this.isSeatBooked(seat)

    ) {

      return;

    }


    // Deselect existing seat

    if (this.isSeatSelected(seat)) {

      this.selectedSeats =

        this.selectedSeats.filter(

          selected => selected !== seat

        );

      return;

    }


    // Maximum seat selection

    if (

      this.selectedSeats.length >=

      this.passengers

    ) {

      void this.showAlert(

        `You can select only ${this.passengers} seat(s).`

      );

      return;

    }


    // Add selected seat

    this.selectedSeats = [

      ...this.selectedSeats,

      seat

    ];

  }


  // =====================================
  // CONTINUE TO REVIEW
  // =====================================

  continueToReview(): void {

    if (

      this.selectedSeats.length !==

      this.passengers

    ) {

      void this.showAlert(

        `Please select ${this.passengers} seat(s).`

      );

      return;

    }

    this.currentStep = 3;

  }


  // =====================================
  // BACK TO PASSENGER
  // =====================================

  backToPassenger(): void {

    if (!this.isSaving) {

      this.currentStep = 1;

    }

  }


  // =====================================
  // BACK TO SEATS
  // =====================================

  backToSeats(): void {

    if (!this.isSaving) {

      this.currentStep = 2;

    }

  }


  // =====================================
  // CONFIRM AND ADD TO CART
  // =====================================

  confirmBooking(): void {

    // Prevent duplicate requests

    if (

      this.currentStep !== 3 ||

      this.isSaving ||

      this.bookingConfirmed

    ) {

      return;

    }


    // Validate train details again

    if (!this.validateTrainDetails()) {

      this.currentStep = 1;

      return;

    }


    // Validate passenger again

    if (!this.validatePassenger()) {

      this.currentStep = 1;

      return;

    }


    // Validate selected seats

    if (

      this.selectedSeats.length !==

      this.passengers

    ) {

      this.currentStep = 2;

      void this.showAlert(

        `Please select ${this.passengers} seat(s).`

      );

      return;

    }


    // Validate passenger gender

    const gender = this.gender;

    if (

      gender !== 'Male' &&

      gender !== 'Female' &&

      gender !== 'Other'

    ) {

      this.currentStep = 1;

      return;

    }


    // =====================================
    // PREPARE DJANGO BOOKING DATA
    // =====================================

    const bookingData: BookingData = {

      transport_type: 'train',

      transport_name: this.trainName,

      transport_number: this.trainNumber,

      from_city: this.from.trim(),

      to_city: this.to.trim(),

      journey_date: this.date,

      departure: this.departure,

      arrival: this.arrival,

      duration: this.duration,

      travel_class: this.trainType,

      passenger_name:
        this.passengerName.trim(),

      age: this.age!,

      gender,

      email: this.email.trim(),

      phone: this.phone.trim(),

      passengers: this.passengers,

      selected_seats: [

        ...this.selectedSeats

      ],

      price: this.price

    };


    // =====================================
    // START LOADING
    // =====================================

    this.isSaving = true;


    // =====================================
    // SAVE BOOKING TO DJANGO
    // =====================================

    this.apiService.saveBooking(

      bookingData

    ).subscribe({

      // =====================================
      // SUCCESS RESPONSE
      // =====================================

      next: (response) => {

        console.log(

          'Train booking saved successfully:',

          response

        );

        this.isSaving = false;

        this.bookingConfirmed = true;


        // Open cart after successful save

        void this.router.navigate(['/cart']);

      },


      // =====================================
      // ERROR RESPONSE
      // =====================================

      error: (error: unknown) => {

        this.isSaving = false;

        console.error(

          'Train booking failed:',

          error

        );


        // Read Django validation errors

        const details =

          typeof error === 'object' &&

          error !== null &&

          'error' in error

            ? error.error

            : null;


        if (

          details &&

          typeof details === 'object'

        ) {

          const messages =

            Object.entries(details)

              .map(([field, value]) => {

                const message =

                  Array.isArray(value)

                    ? value.join(', ')

                    : String(value);

                return `${field}: ${message}`;

              })

              .join('\n');


          void this.showAlert(

            messages ||

            'Unable to save your train booking.'

          );

          return;

        }


        // Django server connection error

        void this.showAlert(

          'Unable to save your train booking. Please check whether Django is running.'

        );

      }

    });

  }


  // =====================================
  // SHOW ALERT
  // =====================================

  async showAlert(

    message: string

  ): Promise<void> {

    const alert =

      await this.alertController.create({

        header: 'BookMyTicket',

        message,

        buttons: ['OK']

      });

    await alert.present();

  }

}