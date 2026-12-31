import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import type { OnInit } from '@angular/core';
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
  airplane,
  airplaneOutline,
  busOutline,
  trainOutline,
  arrowBackOutline,
  arrowForward,
  arrowForwardOutline,
  filterOutline,
  closeOutline,
  cartOutline,
  personOutline,
  calendarOutline,
  locationOutline,
  timeOutline,
  ticketOutline,
  walletOutline,
  chevronDownOutline,
  chevronForwardOutline,
  menuOutline,
  checkmarkCircleOutline,
  searchOutline,
  swapHorizontalOutline
} from 'ionicons/icons';


/* =================================================
   TICKET INTERFACE
================================================= */

interface TravelResult {

  name: string;

  number: string;

  type: string;

  departure: string;

  arrival: string;

  duration: string;

  durationMinutes: number;

  departureMinutes: number;

  price: number;

  seatsAvailable: number;

}


/* =================================================
   COMPONENT
================================================= */

@Component({

  selector: 'app-results',

  templateUrl: './results.page.html',

  styleUrls: ['./results.page.scss'],

  standalone: true,

  imports: [

    CommonModule,

    FormsModule,

    IonContent,

    IonIcon,

    RouterLink

  ]

})


export class SearchResultsPage implements OnInit {


  /* ===============================================
     CURRENT YEAR
  =============================================== */

  currentYear: number =
    new Date().getFullYear();


  /* ===============================================
     JOURNEY DETAILS
  =============================================== */

  travelType: string = 'flight';

  from: string = 'Chennai';

  to: string = 'Bengaluru';

  journeyDate: string = '';

  passengers: number = 1;

  tripType: string = 'one-way';

  returnDate: string = '';

  travelClass: string = 'Economy';


  /* ===============================================
     SORTING
  =============================================== */

  sortBy: string = 'recommended';

  results: TravelResult[] = [];

  sortedResults: TravelResult[] = [];


  /* ===============================================
     MOBILE FILTER
  =============================================== */

  showFilters: boolean = false;

  selectedTicket: TravelResult | null = null;


  /* ===============================================
     ROUTER
  =============================================== */

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);


  /* ===============================================
     CONSTRUCTOR
  =============================================== */

  constructor() {

    addIcons({

      airplane,

      airplaneOutline,

      busOutline,

      trainOutline,

      arrowBackOutline,

      arrowForward,

      arrowForwardOutline,

      filterOutline,

      closeOutline,

      cartOutline,

      personOutline,

      calendarOutline,

      locationOutline,

      timeOutline,

      ticketOutline,

      walletOutline,

      chevronDownOutline,

      chevronForwardOutline,

      menuOutline,

      checkmarkCircleOutline,

      searchOutline,

      swapHorizontalOutline

    });

  }


  /* ===============================================
     PAGE INITIALIZATION
  =============================================== */

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {

      this.travelType =
        params['travelType'] || 'flight';

      this.from =
        params['from'] || 'Chennai';

      this.to =
        params['to'] || 'Bengaluru';

      this.journeyDate =
        params['date'] || this.getTodayDate();

      this.passengers =
        Number(params['passengers']) || 1;

      this.tripType =
        params['tripType'] || 'one-way';

      this.returnDate =
        params['returnDate'] || '';

      this.travelClass =
        params['travelClass'] || 'Economy';

      this.sortBy = 'recommended';

      this.loadResults();

    });

  }


  /* ===============================================
     DYNAMIC HERO IMAGE
  =============================================== */

  get heroImage(): string {

    switch (this.travelType) {

      case 'bus':

        return '/assets/images/bus_hero.jpg';


      case 'train':

        return '/assets/images/train_hero.jpg';


      case 'flight':

      default:

        return '/assets/images/flight_hero.jpg';

    }

  }


  /* ===============================================
     DYNAMIC TRANSPORT ICON
  =============================================== */

  get transportIcon(): string {

    switch (this.travelType) {

      case 'bus':

        return 'bus-outline';


      case 'train':

        return 'train-outline';


      case 'flight':

      default:

        return 'airplane-outline';

    }

  }


  /* ===============================================
     TRANSPORT LABEL
  =============================================== */

  get transportLabel(): string {

    switch (this.travelType) {

      case 'bus':

        return 'Buses';


      case 'train':

        return 'Trains';


      case 'flight':

      default:

        return 'Flights';

    }

  }


  /* ===============================================
     DYNAMIC HERO TITLE
  =============================================== */

  get heroTitle(): string {

    switch (this.travelType) {

      case 'bus':

        return 'Comfortable Roads. Memorable Journeys.';


      case 'train':

        return 'Discover More with Every Journey.';


      case 'flight':

      default:

        return 'Explore the World Above the Clouds.';

    }

  }


  /* ===============================================
     DYNAMIC HERO DESCRIPTION
  =============================================== */

  get heroDescription(): string {

    switch (this.travelType) {

      case 'bus':

        return 'Travel comfortably with affordable fares, convenient timings and a journey designed around you.';


      case 'train':

        return 'Experience scenic routes, comfortable travel and memorable journeys across destinations.';


      case 'flight':

      default:

        return 'Find the best flights, enjoy comfortable travel and make every journey extraordinary.';

    }

  }


  /* ===============================================
     JOURNEY DATE FORMAT
  =============================================== */

  get formattedDate(): string {

    if (!this.journeyDate) {

      return '';

    }

    return new Date(
      this.journeyDate + 'T00:00:00'
    ).toLocaleDateString('en-IN', {

      day: '2-digit',

      month: 'short',

      year: 'numeric'

    });

  }


  /* ===============================================
     PASSENGER LABEL
  =============================================== */

  get passengerLabel(): string {

    return this.passengers === 1

      ? '1 Passenger'

      : `${this.passengers} Passengers`;

  }


  /* ===============================================
     RESULT COUNT
  =============================================== */

  get resultCount(): number {

    return this.sortedResults.length;

  }


  /* ===============================================
     LOWEST PRICE
  =============================================== */

  get lowestPrice(): number {

    if (this.results.length === 0) {

      return 0;

    }

    return Math.min(

      ...this.results.map(
        item => item.price
      )

    );

  }


  /* ===============================================
     LOAD RESULTS
  =============================================== */

  loadResults(): void {

    switch (this.travelType) {

      case 'bus':

        this.results = [...this.busResults];

        break;


      case 'train':

        this.results = [...this.trainResults];

        break;


      case 'flight':

      default:

        this.results = [...this.flightResults];

        break;

    }

    this.sortResults();

  }


  /* ===============================================
     SAMPLE FLIGHT RESULTS
  =============================================== */

  flightResults: TravelResult[] = [

    {

      name: 'Air India',

      number: 'AI 672',

      type: 'Economy',

      departure: '06:30',

      arrival: '07:35',

      duration: '1h 05m',

      durationMinutes: 65,

      departureMinutes: 390,

      price: 2950,

      seatsAvailable: 24

    },

    {

      name: 'IndiGo',

      number: '6E 534',

      type: 'Economy',

      departure: '09:15',

      arrival: '10:20',

      duration: '1h 05m',

      durationMinutes: 65,

      departureMinutes: 555,

      price: 2450,

      seatsAvailable: 18

    },

    {

      name: 'SpiceJet',

      number: 'SG 320',

      type: 'Economy',

      departure: '13:40',

      arrival: '14:50',

      duration: '1h 10m',

      durationMinutes: 70,

      departureMinutes: 820,

      price: 3150,

      seatsAvailable: 12

    },

    {

      name: 'Air India',

      number: 'AI 589',

      type: 'Economy',

      departure: '18:20',

      arrival: '19:30',

      duration: '1h 10m',

      durationMinutes: 70,

      departureMinutes: 1100,

      price: 3650,

      seatsAvailable: 20

    }

  ];


  /* ===============================================
     SAMPLE BUS RESULTS
  =============================================== */

  busResults: TravelResult[] = [

    {

      name: 'KPN Travels',

      number: 'KPN 101',

      type: 'AC Sleeper',

      departure: '06:00',

      arrival: '12:30',

      duration: '6h 30m',

      durationMinutes: 390,

      departureMinutes: 360,

      price: 750,

      seatsAvailable: 20

    },

    {

      name: 'SRS Travels',

      number: 'SRS 205',

      type: 'AC Seater',

      departure: '08:30',

      arrival: '15:00',

      duration: '6h 30m',

      durationMinutes: 390,

      departureMinutes: 510,

      price: 650,

      seatsAvailable: 16

    },

    {

      name: 'Orange Travels',

      number: 'ORG 310',

      type: 'AC Sleeper',

      departure: '21:00',

      arrival: '03:30',

      duration: '6h 30m',

      durationMinutes: 390,

      departureMinutes: 1260,

      price: 950,

      seatsAvailable: 14

    },

    {

      name: 'KPN Travels',

      number: 'KPN 402',

      type: 'Non AC Sleeper',

      departure: '22:15',

      arrival: '05:00',

      duration: '6h 45m',

      durationMinutes: 405,

      departureMinutes: 1335,

      price: 550,

      seatsAvailable: 22

    }

  ];


  /* ===============================================
     SAMPLE TRAIN RESULTS
  =============================================== */

  trainResults: TravelResult[] = [

    {

      name: 'Brindavan Express',

      number: '12639',

      type: 'Chair Car',

      departure: '07:50',

      arrival: '13:50',

      duration: '6h 00m',

      durationMinutes: 360,

      departureMinutes: 470,

      price: 550,

      seatsAvailable: 32

    },

    {

      name: 'Bengaluru Express',

      number: '12657',

      type: 'Sleeper',

      departure: '13:30',

      arrival: '20:00',

      duration: '6h 30m',

      durationMinutes: 390,

      departureMinutes: 810,

      price: 650,

      seatsAvailable: 28

    },

    {

      name: 'Shatabdi Express',

      number: '12027',

      type: 'AC Chair Car',

      departure: '17:30',

      arrival: '22:20',

      duration: '4h 50m',

      durationMinutes: 290,

      departureMinutes: 1050,

      price: 1150,

      seatsAvailable: 15

    },

    {

      name: 'Mail Express',

      number: '12609',

      type: 'Sleeper',

      departure: '23:30',

      arrival: '06:00',

      duration: '6h 30m',

      durationMinutes: 390,

      departureMinutes: 1410,

      price: 500,

      seatsAvailable: 40

    }

  ];


  /* ===============================================
     SORT RESULTS
  =============================================== */

  sortResults(): void {

    this.sortedResults = [...this.results];

    switch (this.sortBy) {

      case 'price-low':

        this.sortedResults.sort(

          (a, b) => a.price - b.price

        );

        break;


      case 'price-high':

        this.sortedResults.sort(

          (a, b) => b.price - a.price

        );

        break;


      case 'duration':

        this.sortedResults.sort(

          (a, b) =>
            a.durationMinutes -
            b.durationMinutes

        );

        break;


      case 'departure':

        this.sortedResults.sort(

          (a, b) =>
            a.departureMinutes -
            b.departureMinutes

        );

        break;


      case 'recommended':

      default:

        this.sortedResults = [...this.results];

        break;

    }

  }


  /* ===============================================
     TOGGLE MOBILE FILTER
  =============================================== */

  toggleFilters(): void {

    this.showFilters = !this.showFilters;

  }


  /* ===============================================
     CLOSE MOBILE FILTER
  =============================================== */

  closeFilters(): void {

    this.showFilters = false;

  }


  /* ===============================================
     RESET FILTERS
  =============================================== */

  resetFilters(): void {

    this.sortBy = 'recommended';

    this.sortResults();

    this.showFilters = false;

  }


  /* ===============================================
     BOOK TICKET
  =============================================== */

  bookTicket(item: TravelResult): void {

    const commonParams = {

      from: this.from,

      to: this.to,

      date: this.journeyDate,

      passengers: this.passengers,

      price: item.price,

      departure: item.departure,

      arrival: item.arrival,

      duration: item.duration

    };


    /* FLIGHT BOOKING */

    if (this.travelType === 'flight') {

      this.router.navigate(

        ['/flightbooking'],

        {

          queryParams: {

            ...commonParams,

            airline: item.name,

            flightNumber: item.number,

            travelClass: this.travelClass,

            tripType: this.tripType,

            returnDate: this.returnDate

          }

        }

      );

    }


    /* BUS BOOKING */

    else if (this.travelType === 'bus') {

      this.router.navigate(

        ['/busbooking'],

        {

          queryParams: {

            ...commonParams,

            operator: item.name,

            busNumber: item.number,

            busType: item.type,

            seatsAvailable: item.seatsAvailable

          }

        }

      );

    }


    /* TRAIN BOOKING */

    else if (this.travelType === 'train') {

      this.router.navigate(

        ['/trainbooking'],

        {

          queryParams: {

            ...commonParams,

            trainName: item.name,

            trainNumber: item.number,

            trainType: item.type,

            seatsAvailable: item.seatsAvailable

          }

        }

      );

    }

  }


  /* ===============================================
     GO TO DASHBOARD
  =============================================== */

  goToDashboard(): void {

    this.router.navigate(['/dashboard']);

  }


  /* ===============================================
     GO TO CART
  =============================================== */

  goToCart(): void {

    this.router.navigate(['/cart']);

  }


  /* ===============================================
     GO TO MY BOOKINGS
  =============================================== */

  goToBookings(): void {

    this.router.navigate(['/my-bookings']);

  }


  /* ===============================================
     GO TO PROFILE
  =============================================== */

  goToProfile(): void {

    this.router.navigate(['/profile']);

  }


  openBookingPopup(item: TravelResult): void {

    this.selectedTicket = item;

  }

  closeBookingPopup(): void {

    this.selectedTicket = null;

  }

  confirmBooking(): void {

    const ticket = this.selectedTicket;

    if (!ticket) {
      return;
    }

    this.closeBookingPopup();
    this.bookTicket(ticket);

  }


  /* ===============================================
     GET TODAY DATE
  =============================================== */

  getTodayDate(): string {

    const today = new Date();

    const year = today.getFullYear();

    const month =
      String(today.getMonth() + 1)
        .padStart(2, '0');

    const day =
      String(today.getDate())
        .padStart(2, '0');

    return `${year}-${month}-${day}`;

  }

}