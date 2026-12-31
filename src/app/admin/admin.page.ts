import { CommonModule } from '@angular/common';
import {
  Component,
  ChangeDetectorRef,
  inject,
  type OnInit
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonContent,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  airplaneOutline,
  busOutline,
  trainOutline,
  ticketOutline,
  peopleOutline,
  walletOutline,
  cartOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  timeOutline,
  refreshOutline,
  searchOutline,
  gridOutline,
  arrowForwardOutline,
  shieldCheckmarkOutline,
  informationCircleOutline,
  calendarOutline,
  personOutline,
  receiptOutline,
  trendingUpOutline,
  eyeOutline,
  homeOutline
} from 'ionicons/icons';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

import {
  ApiService,
  type BookingResponse,
  type AdminStats,
  type AdminUser
} from '../services/api';


type TransportType =
  'flight' | 'bus' | 'train';


type BookingStatus =
  'cart' | 'confirmed' | 'cancelled' | 'expired';


type AdminSection =
  'overview' | 'bookings' | 'passengers';


interface AdminBooking {

  id: number;

  type: TransportType;

  status: BookingStatus;

  name: string;

  number: string;

  from: string;

  to: string;

  journeyDate: string;

  departure: string;

  arrival: string;

  passengerName: string;

  passengers: number;

  seats: string[];

  travelClass: string;

  totalPrice: number;

}


@Component({

  selector: 'app-admin',

  standalone: true,

  templateUrl: './admin.page.html',

  styleUrls: ['./admin.page.scss'],

  imports: [

    CommonModule,

    FormsModule,

    RouterLink,

    IonContent,

    IonIcon

  ]

})


export class AdminPage implements OnInit {


  private readonly apiService =
    inject(ApiService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  /* =====================================
     VARIABLES
  ===================================== */

  bookings: AdminBooking[] = [];

  recentUsers: AdminUser[] = [];

  dashboardRecentBookings: AdminBooking[] = [];

  stats: AdminStats | null = null;

  isLoading = false;

  errorMessage = '';

  searchText = '';

  selectedTransport = 'all';

  selectedStatus = 'all';

  activeSection: AdminSection = 'overview';


  /* =====================================
     SWEETALERT
  ===================================== */

  private readonly popup = Swal.mixin({

    target: document.body,

    heightAuto: false,

    confirmButtonColor: '#713bd1',

    background: '#ffffff',

    color: '#251b3d'

  });


  /* =====================================
     CONSTRUCTOR
  ===================================== */

  constructor() {

    addIcons({

      airplaneOutline,

      busOutline,

      trainOutline,

      ticketOutline,

      peopleOutline,

      walletOutline,

      cartOutline,

      checkmarkCircleOutline,

      closeCircleOutline,

      timeOutline,

      refreshOutline,

      searchOutline,

      gridOutline,

      arrowForwardOutline,

      shieldCheckmarkOutline,

      informationCircleOutline,

      calendarOutline,

      personOutline,

      receiptOutline,

      trendingUpOutline,

      eyeOutline,

      homeOutline

    });

  }


  /* =====================================
     INITIAL LOAD
  ===================================== */

  ngOnInit(): void {

    this.loadBookings();

  }


  /* =====================================
     LOAD ADMIN DASHBOARD
     AND ALL BOOKINGS
  ===================================== */

  loadBookings(): void {

    if (this.isLoading) {

      return;

    }


    this.isLoading = true;

    this.errorMessage = '';

    this.cdr.markForCheck();


    forkJoin({

      dashboard:
        this.apiService.getAdminDashboard(),

      bookings:
        this.apiService.getAdminBookings()

    }).subscribe({

      next: ({ dashboard, bookings }) => {


        if (

          !dashboard?.stats ||

          !Array.isArray(bookings)

        ) {

          this.stats = null;

          this.bookings = [];

          this.recentUsers = [];

          this.dashboardRecentBookings = [];

          this.errorMessage =

            'Invalid response from Django.';

          this.isLoading = false;

          this.cdr.markForCheck();

          return;

        }


        // Save dashboard statistics

        this.stats = dashboard.stats;


        // Save recent registered users

        this.recentUsers =

          Array.isArray(dashboard.recent_users)

            ? dashboard.recent_users

            : [];


        // Save recent bookings from dashboard

        this.dashboardRecentBookings =

          Array.isArray(dashboard.recent_bookings)

            ? dashboard.recent_bookings.map(

                booking => this.mapBooking(booking)

              )

            : [];


        // Save all bookings

        this.bookings = bookings.map(

          booking => this.mapBooking(booking)

        );


        console.log(

          'Admin dashboard:',

          dashboard

        );

        console.log(

          'All admin bookings:',

          this.bookings

        );


        this.isLoading = false;

        this.cdr.markForCheck();

      },


      error: (error) => {


        console.error(

          'Admin dashboard error:',

          error

        );


        if (error.status === 403) {

          this.errorMessage =

            'Admin access required.';

        }

        else if (error.status === 401) {

          this.errorMessage =

            'Your session has expired. Please login again.';

        }

        else {

          this.errorMessage =

            'Unable to load admin dashboard. Please check the Django server.';

        }


        this.isLoading = false;

        this.cdr.markForCheck();

      }

    });

  }


  /* =====================================
     REFRESH DASHBOARD
  ===================================== */

  refreshDashboard(): void {

    this.loadBookings();

  }


  /* =====================================
     MAP DJANGO DATA
  ===================================== */

  private mapBooking(

    booking: BookingResponse

  ): AdminBooking {


    const price =

      Number(booking.price) || 0;


    const passengers =

      Number(booking.passengers) || 1;


    const backendTotal =

      Number(booking.total_price);


    return {

      id: booking.id,

      type: booking.transport_type,

      status: booking.status,

      name:

        booking.transport_name || 'Unknown',

      number:

        booking.transport_number || 'N/A',

      from:

        booking.from_city || 'N/A',

      to:

        booking.to_city || 'N/A',

      journeyDate:

        booking.journey_date || '',

      departure:

        booking.departure || 'N/A',

      arrival:

        booking.arrival || 'N/A',

      passengerName:

        booking.passenger_name || 'Passenger',

      passengers,

      seats:

        Array.isArray(booking.selected_seats)

          ? booking.selected_seats

          : [],

      travelClass:

        booking.travel_class || 'Standard',

      totalPrice:

        Number.isFinite(backendTotal) &&

        backendTotal > 0

          ? backendTotal

          : price * passengers

    };

  }


  /* =====================================
     DASHBOARD STATISTICS
     FROM DJANGO DATABASE
  ===================================== */

  get totalUsers(): number {

    return this.stats?.total_users ?? 0;

  }


  get totalBookings(): number {

    return this.stats?.total_bookings ?? 0;

  }


  get confirmedBookings(): number {

    return this.stats?.confirmed_bookings ?? 0;

  }


  get pendingBookings(): number {

    return this.stats?.pending_bookings ?? 0;

  }


  get cancelledBookings(): number {

    return this.stats?.cancelled_bookings ?? 0;

  }


  get expiredBookings(): number {

    return this.stats?.expired_bookings ?? 0;

  }


  get totalPassengers(): number {

    return this.stats?.total_passengers ?? 0;

  }


  get totalRevenue(): number {

    return Number(

      this.stats?.total_revenue

    ) || 0;

  }


  /* =====================================
     TRANSPORT STATISTICS
  ===================================== */

  getTransportCount(

    type: TransportType

  ): number {


    if (type === 'flight') {

      return this.stats?.flight_bookings ?? 0;

    }


    if (type === 'bus') {

      return this.stats?.bus_bookings ?? 0;

    }


    return this.stats?.train_bookings ?? 0;

  }


  getTransportPercentage(

    type: TransportType

  ): number {


    if (this.totalBookings === 0) {

      return 0;

    }


    return Math.round(

      this.getTransportCount(type)

      / this.totalBookings

      * 100

    );

  }


  getTransportIcon(

    type: TransportType

  ): string {


    if (type === 'flight') {

      return 'airplane-outline';

    }


    if (type === 'bus') {

      return 'bus-outline';

    }


    return 'train-outline';

  }


  /* =====================================
     FILTER BOOKINGS
  ===================================== */

  get filteredBookings(): AdminBooking[] {


    const search =

      this.searchText.trim().toLowerCase();


    return this.bookings.filter(booking => {


      const matchesSearch = [

        booking.id.toString(),

        booking.passengerName,

        booking.name,

        booking.number,

        booking.from,

        booking.to

      ].some(value =>

        value.toLowerCase().includes(search)

      );


      const matchesTransport =

        this.selectedTransport === 'all' ||

        booking.type === this.selectedTransport;


      const matchesStatus =

        this.selectedStatus === 'all' ||

        booking.status === this.selectedStatus;


      return (

        matchesSearch &&

        matchesTransport &&

        matchesStatus

      );

    });

  }


  /* =====================================
     RECENT BOOKINGS
  ===================================== */

  get recentBookings(): AdminBooking[] {

    return [...this.dashboardRecentBookings]

      .sort((a, b) => b.id - a.id)

      .slice(0, 5);

  }


  /* =====================================
     PASSENGER BOOKINGS
  ===================================== */

  get passengerBookings(): AdminBooking[] {

    return this.filteredBookings.filter(

      booking => booking.status === 'confirmed'

    );

  }


  /* =====================================
     NAVIGATION
  ===================================== */

  changeSection(

    section: AdminSection

  ): void {

    this.activeSection = section;

  }


  /* =====================================
     STATUS LABEL
  ===================================== */

  getStatusLabel(

    status: BookingStatus

  ): string {


    if (status === 'cart') {

      return 'Pending';

    }


    return (

      status.charAt(0).toUpperCase() +

      status.slice(1)

    );

  }


  /* =====================================
     FORMAT CURRENCY
  ===================================== */

  formatCurrency(

    amount: number

  ): string {


    return amount.toLocaleString('en-IN', {

      style: 'currency',

      currency: 'INR',

      maximumFractionDigits: 2

    });

  }


  /* =====================================
     BOOKING DETAILS
  ===================================== */

  async viewBooking(

    booking: AdminBooking

  ): Promise<void> {


    await this.popup.fire({

      icon: 'info',

      title: `Booking #${booking.id}`,

      html: `

        <div style="text-align:left;line-height:2">

          <strong>Passenger:</strong>
          ${this.escapeHtml(booking.passengerName)}

          <br>

          <strong>Transport:</strong>
          ${this.escapeHtml(booking.name)}

          <br>

          <strong>Number:</strong>
          ${this.escapeHtml(booking.number)}

          <br>

          <strong>From:</strong>
          ${this.escapeHtml(booking.from)}

          <br>

          <strong>To:</strong>
          ${this.escapeHtml(booking.to)}

          <br>

          <strong>Date:</strong>
          ${this.escapeHtml(booking.journeyDate)}

          <br>

          <strong>Class:</strong>
          ${this.escapeHtml(booking.travelClass)}

          <br>

          <strong>Passengers:</strong>
          ${booking.passengers}

          <br>

          <strong>Seats:</strong>
          ${this.escapeHtml(

            booking.seats.join(', ')

            || 'Not selected'

          )}

          <br>

          <strong>Status:</strong>
          ${this.escapeHtml(

            this.getStatusLabel(booking.status)

          )}

          <br>

          <strong>Amount:</strong>
          ${this.formatCurrency(booking.totalPrice)}

        </div>

      `,

      confirmButtonText: 'Close'

    });

  }


  /* =====================================
     SAFE POPUP TEXT
  ===================================== */

  private escapeHtml(

    value: string

  ): string {


    const element =

      document.createElement('div');


    element.textContent = value;


    return element.innerHTML;

  }

}