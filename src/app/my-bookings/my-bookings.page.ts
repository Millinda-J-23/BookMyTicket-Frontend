import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  ChangeDetectorRef,
  type OnDestroy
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
  arrowBackOutline,
  busOutline,
  calendarOutline,
  checkmarkCircleOutline,
  closeCircleOutline,
  closeOutline,
  filterOutline,
  chevronDownOutline,
  printOutline,
  refreshOutline,
  searchOutline,
  ticketOutline,
  trainOutline,
  timeOutline,
  alertCircleOutline,
  arrowForwardOutline

} from 'ionicons/icons';
import type { Subscription } from 'rxjs';

import {

  ApiService,

  type BookingResponse,

  type BookingStatus,

  type TransportType

} from '../services/api';


/* =========================================
   BOOKING ITEM INTERFACE
========================================= */

interface BookingItem {

  id: number;

  type: TransportType;

  name: string;

  number: string;

  from: string;

  to: string;

  journeyDate: string;

  departure: string;

  arrival: string;

  duration: string;

  travelClass: string;

  passengerName: string;

  age: number;

  gender: string;

  email: string;

  phone: string;

  selectedSeats: string[];

  passengers: number;

  totalPrice: number;

  status: BookingStatus;

}


/* =========================================
   FILTER TYPES
========================================= */

type TransportFilter = 'all' | TransportType;

type TripFilter = 'all' | 'upcoming' | 'past';


/* =========================================
   MY BOOKINGS COMPONENT
========================================= */

@Component({

  selector: 'app-my-bookings',

  standalone: true,

  templateUrl: './my-bookings.page.html',

  styleUrls: ['./my-bookings.page.scss'],

  imports: [

    CommonModule,

    FormsModule,

    RouterLink,

    IonContent,

    IonIcon

  ],

})

export class MyBookingsPage implements OnDestroy {


  /* =====================================
     SERVICES
  ===================================== */

  private readonly apiService =
    inject(ApiService);

  private readonly cdr =
    inject(ChangeDetectorRef);

  private bookingSubscription?: Subscription;

  private printTimer?:
    ReturnType<typeof setTimeout>;

  private cleanupTimer?:
    ReturnType<typeof setTimeout>;

  private printFrame?: HTMLIFrameElement;


  /* =====================================
     VARIABLES
  ===================================== */

  bookings: BookingItem[] = [];

  isLoading = false;

  errorMessage = '';


  /* =====================================
     FILTER VARIABLES
  ===================================== */

  searchText = '';

  selectedTransport: TransportFilter = 'all';

  selectedTrip: TripFilter = 'all';


  /* =====================================
     PRINT VARIABLES
  ===================================== */

  printingBookingId: number | null = null;


  /* =====================================
     REGISTER ICONS
  ===================================== */

  constructor() {

    addIcons({

      airplaneOutline,

      arrowBackOutline,

      busOutline,

      calendarOutline,

      checkmarkCircleOutline,

      closeCircleOutline,

      closeOutline,

      filterOutline,

      chevronDownOutline,

      printOutline,

      refreshOutline,

      searchOutline,

      ticketOutline,

      trainOutline,

      timeOutline,

      alertCircleOutline,

      arrowForwardOutline

    });

  }


  /* =====================================
     PAGE ENTER
  ===================================== */

  ionViewWillEnter(): void {

    this.loadBookings();

  }


  /* =====================================
     LOAD BOOKINGS FROM DJANGO
  ===================================== */

  loadBookings(): void {

    this.bookingSubscription?.unsubscribe();

    this.isLoading = true;

    this.errorMessage = '';

    this.cdr.markForCheck();


    this.bookingSubscription = this.apiService

      .getMyBookings()

      .subscribe({

        next: (response: BookingResponse[]) => {

          console.log(

            'My Bookings API Response:',

            response

          );


          if (!Array.isArray(response)) {

            this.bookings = [];

            this.errorMessage =

              'Invalid booking data received from Django.';

            this.isLoading = false;

            this.cdr.markForCheck();

            return;

          }


          this.bookings = response

            .filter(

              (booking) =>

                booking.status === 'confirmed'

            )

            .map(

              (booking) =>

                this.mapBooking(booking)

            )

            .sort(

              (a, b) => b.id - a.id

            );


          this.isLoading = false;

          this.cdr.markForCheck();

        },


        error: (error) => {

          console.error(

            'My Bookings API Error:',

            error

          );


          this.bookings = [];

          this.errorMessage =

            'Unable to load your confirmed bookings. Please try again.';

          this.isLoading = false;

          this.cdr.markForCheck();

        }

      });

  }


  /* =====================================
     MAP DJANGO RESPONSE
  ===================================== */

  private mapBooking(

    booking: BookingResponse

  ): BookingItem {


    const passengers =

      Number(booking.passengers) || 1;


    const price =

      Number(booking.price) || 0;


    const responseTotal =

      Number(booking.total_price);


    const totalPrice =

      Number.isFinite(responseTotal) &&

      responseTotal > 0

        ? responseTotal

        : price * passengers;


    return {

      id: Number(booking.id),


      type: booking.transport_type,


      name:

        booking.transport_name ||

        'Travel Booking',


      number:

        booking.transport_number ||

        'N/A',


      from:

        booking.from_city ||

        'Unknown',


      to:

        booking.to_city ||

        'Unknown',


      journeyDate:

        booking.journey_date || '',


      departure:

        booking.departure || '--:--',


      arrival:

        booking.arrival || '--:--',


      duration:

        booking.duration || 'Journey',


      travelClass:

        booking.travel_class ||

        'Standard',


      passengerName:

        booking.passenger_name ||

        'Passenger',


      age:

        Number(booking.age) || 0,


      gender:

        booking.gender ||

        'Not specified',


      email:

        booking.email || '',


      phone:

        booking.phone || '',


      selectedSeats:

        Array.isArray(booking.selected_seats)

          ? booking.selected_seats.map(String)

          : [],


      passengers,


      totalPrice,


      status: booking.status

    };

  }


  /* =====================================
     FILTER BOOKINGS
  ===================================== */

  get filteredBookings(): BookingItem[] {


    const search =

      this.searchText

        .trim()

        .toLowerCase();


    return this.bookings.filter(

      (booking) => {


        /* SEARCH FILTER */

        const matchesSearch =

          !search ||

          [

            String(booking.id),

            booking.passengerName,

            booking.name,

            booking.number,

            booking.from,

            booking.to,

            booking.status,

            booking.selectedSeats.join(', ')

          ].some(

            (value) =>

              String(value)

                .toLowerCase()

                .includes(search)

          );


        /* TRANSPORT FILTER */

        const matchesTransport =

          this.selectedTransport === 'all' ||

          booking.type ===

            this.selectedTransport;


        /* JOURNEY FILTER */

        const journeyDate =

          this.parseJourneyDate(

            booking.journeyDate

          );


        const upcoming =

          this.isUpcoming(

            booking.journeyDate

          );


        const past =

          journeyDate !== null &&

          !upcoming;


        const matchesTrip =

          this.selectedTrip === 'all' ||

          (

            this.selectedTrip === 'upcoming' &&

            upcoming

          ) ||

          (

            this.selectedTrip === 'past' &&

            past

          );


        return (

          matchesSearch &&

          matchesTransport &&

          matchesTrip

        );

      }

    );

  }


  /* =====================================
     PARSE JOURNEY DATE
  ===================================== */

  private parseJourneyDate(

    dateValue: string

  ): Date | null {


    if (!dateValue) {

      return null;

    }


    const parts = dateValue

      .substring(0, 10)

      .split('-')

      .map(Number);


    if (

      parts.length !== 3 ||

      parts.some(Number.isNaN)

    ) {

      return null;

    }


    const [year, month, day] = parts;


    const date = new Date(

      year,

      month - 1,

      day

    );


    if (

      date.getFullYear() !== year ||

      date.getMonth() !== month - 1 ||

      date.getDate() !== day

    ) {

      return null;

    }


    date.setHours(0, 0, 0, 0);


    return date;

  }


  /* =====================================
     CHECK UPCOMING JOURNEY
  ===================================== */

  isUpcoming(

    dateValue: string

  ): boolean {


    const journeyDate =

      this.parseJourneyDate(dateValue);


    if (!journeyDate) {

      return false;

    }


    const today = new Date();


    today.setHours(0, 0, 0, 0);


    return journeyDate >= today;

  }


  /* =====================================
     FORMAT JOURNEY DATE
  ===================================== */

  formatJourneyDate(

    dateValue: string

  ): string {


    if (!dateValue) {

      return 'Date unavailable';

    }


    const date =

      this.parseJourneyDate(dateValue);


    if (!date) {

      return dateValue;

    }


    return date.toLocaleDateString(

      'en-IN',

      {

        day: '2-digit',

        month: 'short',

        year: 'numeric'

      }

    );

  }


  /* =====================================
     TRANSPORT ICON
  ===================================== */

  getTransportIcon(

    type: TransportType

  ): string {


    switch (type) {

      case 'flight':

        return 'airplane-outline';


      case 'bus':

        return 'bus-outline';


      case 'train':

        return 'train-outline';


      default:

        return 'ticket-outline';

    }

  }


  /* =====================================
     TRANSPORT TITLE
  ===================================== */

  getTransportTitle(

    type: TransportType

  ): string {


    switch (type) {

      case 'flight':

        return 'Flight';


      case 'bus':

        return 'Bus';


      case 'train':

        return 'Train';


      default:

        return 'Travel';

    }

  }


  /* =====================================
     STATUS LABEL
  ===================================== */

  getStatusLabel(

    status: BookingStatus

  ): string {


    switch (status) {

      case 'confirmed':

        return 'Confirmed';


      case 'cancelled':

        return 'Cancelled';


      case 'expired':

        return 'Expired';


      case 'cart':

        return 'In Cart';


      default:

        return String(status);

    }

  }


  /* =====================================
     STATUS ICON
  ===================================== */

  getStatusIcon(

    status: BookingStatus

  ): string {


    switch (status) {

      case 'confirmed':

        return 'checkmark-circle-outline';


      case 'cancelled':

        return 'close-circle-outline';


      case 'expired':

        return 'time-outline';


      case 'cart':

        return 'alert-circle-outline';


      default:

        return 'ticket-outline';

    }

  }


  /* =====================================
     FORMAT SELECTED SEATS
  ===================================== */

  getSelectedSeats(

    seats: string[] | string | null | undefined

  ): string {


    if (!seats) {

      return 'Not Assigned';

    }


    if (Array.isArray(seats)) {

      return seats.length

        ? seats.join(', ')

        : 'Not Assigned';

    }


    return String(seats);

  }


  /* =====================================
     FORMAT PRICE
  ===================================== */

  private formatPrice(

    amount: number

  ): string {


    return new Intl.NumberFormat(

      'en-IN',

      {

        style: 'currency',

        currency: 'INR',

        minimumFractionDigits: 2,

        maximumFractionDigits: 2

      }

    ).format(amount);

  }


  /* =====================================
     ESCAPE PRINT CONTENT
  ===================================== */

  private escapeHtml(

    value: unknown

  ): string {


    const element =

      document.createElement('span');


    element.textContent =

      String(value ?? '');


    return element.innerHTML;

  }


  /* =====================================
     PRINT SINGLE CONFIRMED TICKET
  ===================================== */

  printTicket(

    booking: BookingItem

  ): void {


    if (booking.status !== 'confirmed') {

      alert(

        'Only confirmed tickets can be printed.'

      );

      return;

    }


    if (this.printingBookingId !== null) {

      return;

    }


    if (

      typeof window === 'undefined' ||

      typeof document === 'undefined'

    ) {

      return;

    }


    this.printingBookingId = booking.id;

    this.cdr.markForCheck();


    try {


      /* CREATE PRINT FRAME */

      const frame =

        document.createElement('iframe');


      frame.setAttribute(

        'title',

        'BookMyTicket Print Ticket'

      );


      frame.setAttribute(

        'aria-hidden',

        'true'

      );


      Object.assign(frame.style, {

        position: 'fixed',

        width: '1px',

        height: '1px',

        right: '0',

        bottom: '0',

        opacity: '0',

        border: '0',

        pointerEvents: 'none'

      });


      document.body.appendChild(frame);


      this.printFrame = frame;


      const printDocument =

        frame.contentDocument;


      const printWindow =

        frame.contentWindow;


      if (!printDocument || !printWindow) {

        this.cleanupPrint();


        alert(

          'Unable to open print preview. Please try again.'

        );

        return;

      }


      /* WRITE SELECTED TICKET */

      printDocument.open();


      printDocument.write(

        this.buildPrintTicket(booking)

      );


      printDocument.close();


      /* CLEANUP AFTER PRINT */

      printWindow.onafterprint = () => {

        this.cleanupPrint();

      };


      /* PRINT PREVIEW */

      this.printTimer = setTimeout(

        () => {

          try {

            printWindow.focus();

            printWindow.print();

          } catch (error) {

            console.error(

              'Print error:',

              error

            );


            alert(

              'Unable to print the ticket. Please try again.'

            );


            this.cleanupPrint();

          }

        },

        350

      );


      /* FALLBACK CLEANUP */

      this.cleanupTimer = setTimeout(

        () => this.cleanupPrint(),

        120000

      );


    } catch (error) {


      console.error(

        'Ticket printing failed:',

        error

      );


      this.cleanupPrint();


      alert(

        'Unable to prepare the ticket. Please try again.'

      );

    }

  }


  /* =====================================
     BUILD PROFESSIONAL PRINT TICKET
  ===================================== */

  private buildPrintTicket(

    booking: BookingItem

  ): string {


    const e = (value: unknown) =>

      this.escapeHtml(value);


    const transport =

      this.getTransportTitle(

        booking.type

      );


    const date =

      this.formatJourneyDate(

        booking.journeyDate

      );


    const seats =

      this.getSelectedSeats(

        booking.selectedSeats

      );


    const price =

      this.formatPrice(

        booking.totalPrice

      );


    return `

<!DOCTYPE html>

<html lang="en">

<head>

  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0">

  <title>
    BookMyTicket - Ticket ${e(booking.id)}
  </title>


  <style>

    @page {

      size: A4 portrait;

      margin: 15mm;

    }


    * {

      box-sizing: border-box;

    }


    body {

      margin: 0;

      padding: 0;

      background: #ffffff;

      color: #251b3d;

      font-family: Arial, sans-serif;

      -webkit-print-color-adjust: exact;

      print-color-adjust: exact;

    }


    .print-wrapper {

      max-width: 180mm;

      margin: 0 auto;

      padding: 12px;

    }


    .brand-header {

      display: flex;

      justify-content: space-between;

      align-items: center;

      gap: 20px;

      margin-bottom: 25px;

    }


    .brand {

      margin: 0;

      font-size: 30px;

      font-weight: 800;

      letter-spacing: -1px;

    }


    .brand span {

      color: #713bd1;

    }


    .tagline {

      margin: 5px 0 0;

      color: #746b88;

      font-size: 11px;

    }


    .booking-id {

      text-align: right;

      color: #746b88;

      font-size: 12px;

    }


    .booking-id strong {

      display: block;

      margin-top: 5px;

      color: #251b3d;

      font-size: 17px;

    }


    .ticket {

      overflow: hidden;

      border: 1px solid #dcd3eb;

      border-radius: 18px;

    }


    .ticket-header {

      display: flex;

      align-items: center;

      justify-content: space-between;

      gap: 15px;

      padding: 20px 24px;

      background: #30175a;

      color: #ffffff;

    }


    .ticket-header h2 {

      margin: 0;

      font-size: 22px;

    }


    .ticket-header p {

      margin: 7px 0 0;

      color: #e9dcff;

      font-size: 12px;

    }


    .confirmed {

      padding: 8px 13px;

      background: #e5f8ed;

      color: #167348;

      border-radius: 20px;

      font-size: 12px;

      font-weight: 700;

      white-space: nowrap;

    }


    .ticket-body {

      padding: 25px;

    }


    .route {

      display: grid;

      grid-template-columns: 1fr 70px 1fr;

      align-items: center;

      gap: 15px;

      padding-bottom: 24px;

      border-bottom: 1px dashed #dcd3eb;

    }


    .city {

      min-width: 0;

    }


    .city:last-child {

      text-align: right;

    }


    .city h2 {

      margin: 0 0 8px;

      font-size: 23px;

      overflow-wrap: anywhere;

    }


    .city p {

      margin: 0;

      color: #746b88;

      font-size: 12px;

    }


    .route-arrow {

      text-align: center;

      color: #713bd1;

      font-size: 32px;

    }


    .details {

      display: grid;

      grid-template-columns:

        repeat(2, minmax(0, 1fr));

      gap: 20px 15px;

      padding: 25px 0;

    }


    .detail {

      min-width: 0;

    }


    .detail span {

      display: block;

      margin-bottom: 7px;

      color: #746b88;

      font-size: 11px;

    }


    .detail strong {

      display: block;

      color: #251b3d;

      font-size: 13px;

      overflow-wrap: anywhere;

    }


    .price-section {

      display: flex;

      justify-content: space-between;

      align-items: center;

      gap: 15px;

      padding: 17px 20px;

      background: #f1ebfc;

      border-radius: 12px;

    }


    .price-section span {

      color: #746b88;

      font-size: 13px;

      font-weight: 600;

    }


    .price-section strong {

      color: #6733cb;

      font-size: 25px;

    }


    .ticket-footer {

      padding: 18px;

      border-top: 1px dashed #dcd3eb;

      text-align: center;

      color: #746b88;

      font-size: 11px;

      line-height: 1.7;

    }


    .ticket-footer strong {

      display: block;

      color: #713bd1;

      font-size: 14px;

      margin-bottom: 4px;

    }


    .print-note {

      margin-top: 20px;

      text-align: center;

      color: #746b88;

      font-size: 10px;

      line-height: 1.6;

    }


    @media print {

      html,

      body {

        background: #ffffff;

      }


      .print-wrapper {

        padding: 0;

      }


      .ticket,

      .route,

      .price-section {

        break-inside: avoid;

      }

    }

  </style>

</head>


<body>

  <main class="print-wrapper">


    <!-- BRAND -->

    <header class="brand-header">

      <div>

        <h1 class="brand">

          BookMy<span>Ticket</span>

        </h1>

        <p class="tagline">

          Your journey, our priority

        </p>

      </div>

      <div class="booking-id">

        BOOKING REFERENCE

        <strong>

          #${e(booking.id)}

        </strong>

      </div>

    </header>


    <!-- TICKET -->

    <section class="ticket">

      <div class="ticket-header">

        <div>

          <h2>

            ${e(transport)} Ticket

          </h2>

          <p>

            ${e(booking.name)}

            &nbsp; | &nbsp;

            ${e(booking.number)}

          </p>

        </div>

        <div class="confirmed">

          CONFIRMED

        </div>

      </div>


      <div class="ticket-body">


        <!-- JOURNEY ROUTE -->

        <div class="route">

          <div class="city">

            <h2>${e(booking.from)}</h2>

            <p>${e(booking.departure)}</p>

          </div>

          <div class="route-arrow">

            &#8594;

          </div>

          <div class="city">

            <h2>${e(booking.to)}</h2>

            <p>${e(booking.arrival)}</p>

          </div>

        </div>


        <!-- PASSENGER DETAILS -->

        <div class="details">

          <div class="detail">

            <span>Passenger Name</span>

            <strong>

              ${e(booking.passengerName)}

            </strong>

          </div>


          <div class="detail">

            <span>Journey Date</span>

            <strong>${e(date)}</strong>

          </div>


          <div class="detail">

            <span>Travel Type</span>

            <strong>${e(transport)}</strong>

          </div>


          <div class="detail">

            <span>Travel Class</span>

            <strong>

              ${e(booking.travelClass)}

            </strong>

          </div>


          <div class="detail">

            <span>Seat / Berth</span>

            <strong>${e(seats)}</strong>

          </div>


          <div class="detail">

            <span>Total Passengers</span>

            <strong>

              ${e(booking.passengers)}

            </strong>

          </div>


          <div class="detail">

            <span>Journey Duration</span>

            <strong>

              ${e(booking.duration)}

            </strong>

          </div>


          <div class="detail">

            <span>Booking Status</span>

            <strong>Confirmed</strong>

          </div>

        </div>


        <!-- PRICE -->

        <div class="price-section">

          <span>Total Amount Paid</span>

          <strong>${e(price)}</strong>

        </div>

      </div>


      <!-- FOOTER -->

      <footer class="ticket-footer">

        <strong>

          Have a safe journey!

        </strong>

        Thank you for choosing BookMyTicket.

      </footer>

    </section>


    <p class="print-note">

      This is your booking confirmation.

      Please verify the journey details before travelling.

      <br>

      BookMyTicket © 2026

    </p>

  </main>

</body>

</html>

    `;

  }


  /* =====================================
     CLEAN UP PRINT FRAME
  ===================================== */

  private cleanupPrint(): void {


    if (this.printTimer !== undefined) {

      clearTimeout(this.printTimer);

      this.printTimer = undefined;

    }


    if (this.cleanupTimer !== undefined) {

      clearTimeout(this.cleanupTimer);

      this.cleanupTimer = undefined;

    }


    if (this.printFrame) {

      this.printFrame.remove();

      this.printFrame = undefined;

    }


    this.printingBookingId = null;

    this.cdr.markForCheck();

  }


  /* =====================================
     CLEAR ALL FILTERS
  ===================================== */

  clearFilters(): void {


    this.searchText = '';


    this.selectedTransport = 'all';


    this.selectedTrip = 'all';


    this.cdr.markForCheck();

  }


  /* =====================================
     COMPONENT DESTROY
  ===================================== */

  ngOnDestroy(): void {


    this.bookingSubscription?.unsubscribe();


    this.cleanupPrint();

  }

}