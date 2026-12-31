import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import type { OnDestroy } from '@angular/core';
import {
  Router,
  RouterLink
} from '@angular/router';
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
  cartOutline,
  arrowBackOutline,
  arrowForwardOutline,
  trashOutline,
  timeOutline,
  shieldCheckmarkOutline,
  receiptOutline,
  calendarOutline,
  personOutline,
  peopleOutline,
  briefcaseOutline,
  gridOutline,
  alertCircleOutline,
  informationCircleOutline,
  lockClosedOutline,
  refreshOutline,
  walletOutline,
  pricetagOutline
} from 'ionicons/icons';
import {
  catchError,
  forkJoin,
  firstValueFrom,
  map,
  of
} from 'rxjs';
import Swal from 'sweetalert2';

import {
  ApiService,
  type BookingResponse
} from '../services/api';


/* =========================================
   CART ITEM INTERFACE
========================================= */

interface CartItem {

  id: number;

  type: 'flight' | 'bus' | 'train';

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

  selectedSeats: string[];

  price: number;

  passengers: number;

  totalPrice: number;

  expiresAt: number;

}


/* =========================================
   CART COMPONENT
========================================= */

@Component({

  selector: 'app-cart',

  templateUrl: './cart.page.html',

  styleUrls: ['./cart.page.scss'],

  standalone: true,

  imports: [

    CommonModule,

    RouterLink,

    IonContent,

    IonIcon

  ]

})

export class CartPage implements OnDestroy {


  /* =====================================
     SERVICES
  ===================================== */

  private readonly apiService =
    inject(ApiService);

  private readonly cdr =
    inject(ChangeDetectorRef);

  private readonly router =
    inject(Router);


  /* =====================================
     VARIABLES
  ===================================== */

  cartItems: CartItem[] = [];

  isLoading = false;

  isRemoving = false;

  isCheckingOut = false;

  errorMessage = '';


  /* =====================================
     TIMER VARIABLES
  ===================================== */

  private timer:
    ReturnType<typeof setInterval>
    | undefined;

  private countdownTick = Date.now();

  private expiryRefreshRequested = false;

  private isPageActive = false;

  private loadRequestId = 0;


  /* =====================================
     SWEETALERT SETTINGS
  ===================================== */

  private readonly popup = Swal.mixin({

    target: document.body,

    heightAuto: false,

    confirmButtonColor: '#713bd1',

    cancelButtonColor: '#93889f',

    background: '#ffffff',

    color: '#251b3d',

    reverseButtons: true,

    allowOutsideClick: false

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
      cartOutline,
      arrowBackOutline,
      arrowForwardOutline,
      trashOutline,
      timeOutline,
      shieldCheckmarkOutline,
      receiptOutline,
      calendarOutline,
      personOutline,
      peopleOutline,
      briefcaseOutline,
      gridOutline,
      alertCircleOutline,
      informationCircleOutline,
      lockClosedOutline,
      refreshOutline,
      walletOutline,
      pricetagOutline

    });

  }


  /* =====================================
     PAGE OPEN
  ===================================== */

  ionViewWillEnter(): void {

    this.isPageActive = true;

    this.expiryRefreshRequested = false;

    this.countdownTick = Date.now();

    this.loadCart();

    this.startTimer();

  }


  /* =====================================
     START COUNTDOWN
  ===================================== */

  private startTimer(): void {

    if (this.timer !== undefined) {

      return;

    }

    this.countdownTick = Date.now();

    this.timer = setInterval(() => {

      this.countdownTick = Date.now();

      if (

        this.isPageActive &&

        !this.isLoading &&

        !this.isRemoving &&

        !this.isCheckingOut &&

        !this.expiryRefreshRequested &&

        this.hasExpiredTickets()

      ) {

        this.expiryRefreshRequested = true;

        this.loadCart();

      }

      this.cdr.markForCheck();

    }, 1000);

  }


  /* =====================================
     STOP COUNTDOWN
  ===================================== */

  private stopTimer(): void {

    if (this.timer !== undefined) {

      clearInterval(this.timer);

      this.timer = undefined;

    }

  }


  /* =====================================
     LOAD CART FROM DJANGO
  ===================================== */

  loadCart(): void {

    if (this.isLoading) {

      return;

    }

    const requestId = ++this.loadRequestId;

    this.isLoading = true;

    this.errorMessage = '';

    this.cdr.markForCheck();

    this.apiService.getCart().subscribe({

      next: (response) => {

        if (requestId !== this.loadRequestId) {

          return;

        }

        if (!Array.isArray(response)) {

          this.cartItems = [];

          this.errorMessage =

            'Invalid response received from Django.';

          this.isLoading = false;

          this.cdr.markForCheck();

          return;

        }

        this.cartItems = response

          .filter(

            booking =>
              booking.status === 'cart'

          )

          .map(

            booking =>
              this.mapBooking(booking)

          );

        this.countdownTick = Date.now();

        this.isLoading = false;

        this.cdr.markForCheck();

        console.log(

          'Cart loaded successfully:',

          this.cartItems

        );

      },

      error: (error) => {

        if (requestId !== this.loadRequestId) {

          return;

        }

        console.error(

          'Django Cart Error:',

          error

        );

        this.cartItems = [];

        this.errorMessage =

          'Unable to load your bookings from Django.';

        this.isLoading = false;

        this.cdr.markForCheck();

      }

    });

  }


  /* =====================================
     MAP DJANGO BOOKING
  ===================================== */

  private mapBooking(

    booking: BookingResponse

  ): CartItem {

    const price =

      Number(booking.price) || 0;

    const passengers =

      Number(booking.passengers) || 1;

    const backendTotal =

      Number(booking.total_price);

    const totalPrice =

      Number.isFinite(backendTotal) &&

      backendTotal > 0

        ? backendTotal

        : price * passengers;

    return {

      id: booking.id,

      type: booking.transport_type,

      name:

        booking.transport_name ||

        'Unknown Transport',

      number:

        booking.transport_number ||

        'N/A',

      from:

        booking.from_city ||

        'N/A',

      to:

        booking.to_city ||

        'N/A',

      journeyDate:

        booking.journey_date,

      departure:

        booking.departure ||

        'N/A',

      arrival:

        booking.arrival ||

        'N/A',

      duration:

        booking.duration ||

        'N/A',

      travelClass:

        booking.travel_class ||

        'Standard',

      passengerName:

        booking.passenger_name ||

        'Passenger',

      selectedSeats:

        Array.isArray(booking.selected_seats)

          ? booking.selected_seats

          : [],

      price,

      passengers,

      totalPrice,

      expiresAt:

        booking.expires_at

          ? new Date(

              booking.expires_at

            ).getTime()

          : NaN

    };

  }


  /* =====================================
     TRANSPORT ICON
  ===================================== */

  getTransportIcon(

    type: 'flight' | 'bus' | 'train'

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
     TOTAL TICKETS
  ===================================== */

  get totalTickets(): number {

    return this.cartItems.length;

  }


  /* =====================================
     TOTAL PASSENGERS
  ===================================== */

  get totalPassengers(): number {

    return this.cartItems.reduce(

      (total, item) =>

        total + item.passengers,

      0

    );

  }


  /* =====================================
     TICKET AMOUNT
  ===================================== */

  get totalAmount(): number {

    return this.cartItems.reduce(

      (total, item) =>

        total + item.totalPrice,

      0

    );

  }


  /* =====================================
     CONVENIENCE FEE
  ===================================== */

  get convenienceFee(): number {

    return this.cartItems.length > 0

      ? 50

      : 0;

  }


  /* =====================================
     GRAND TOTAL
  ===================================== */

  get grandTotal(): number {

    return (

      this.totalAmount +

      this.convenienceFee

    );

  }


  /* =====================================
     GET REMAINING TIME
  ===================================== */

  getRemainingTime(

    expiresAt: number

  ): string {

    if (!Number.isFinite(expiresAt)) {

      return 'Unavailable';

    }

    const remaining = Math.max(

      0,

      expiresAt - this.countdownTick

    );

    if (remaining <= 0) {

      return '00m 00s';

    }

    const totalSeconds = Math.ceil(

      remaining / 1000

    );

    const minutes = Math.floor(

      totalSeconds / 60

    );

    const seconds =

      totalSeconds % 60;

    const formattedMinutes =

      minutes.toString().padStart(2, '0');

    const formattedSeconds =

      seconds.toString().padStart(2, '0');

    return (

      `${formattedMinutes}m ` +

      `${formattedSeconds}s`

    );

  }


  /* =====================================
     CHECK TIMER AVAILABLE
  ===================================== */

  isTimerAvailable(

    expiresAt: number

  ): boolean {

    return Number.isFinite(expiresAt);

  }


  /* =====================================
     CHECK SINGLE EXPIRY
  ===================================== */

  isExpired(

    expiresAt: number

  ): boolean {

    return (

      Number.isFinite(expiresAt) &&

      expiresAt <= this.countdownTick

    );

  }


  /* =====================================
     EXPIRING WITHIN 5 MINUTES
  ===================================== */

  isExpiringSoon(

    expiresAt: number

  ): boolean {

    if (!Number.isFinite(expiresAt)) {

      return false;

    }

    const remaining =

      expiresAt - this.countdownTick;

    return (

      remaining > 0 &&

      remaining <= 5 * 60 * 1000

    );

  }


  /* =====================================
     CHECK ANY EXPIRED TICKET
  ===================================== */

  hasExpiredTickets(): boolean {

    return this.cartItems.some(

      item =>

        this.isExpired(item.expiresAt)

    );

  }


  /* =====================================
     CHECK UNAVAILABLE TIMERS
  ===================================== */

  hasUnavailableTimers(): boolean {

    return this.cartItems.some(

      item =>

        !this.isTimerAvailable(

          item.expiresAt

        )

    );

  }


  /* =====================================
     CHECK BEFORE PAYMENT
  ===================================== */

  canCheckout(): boolean {

    return (

      !this.isLoading &&

      !this.isRemoving &&

      !this.isCheckingOut &&

      this.cartItems.length > 0 &&

      !this.hasExpiredTickets() &&

      !this.hasUnavailableTimers()

    );

  }


  /* =====================================
     REMOVE SINGLE TICKET
  ===================================== */

  async removeItem(

    id: number

  ): Promise<void> {

    if (

      this.isRemoving ||

      this.isCheckingOut ||

      this.isLoading

    ) {

      return;

    }

    const result = await this.popup.fire({

      icon: 'warning',

      title: 'Remove Ticket?',

      text:

        'Are you sure you want to remove this ticket from your cart?',

      showCancelButton: true,

      confirmButtonText: 'Yes, Remove',

      cancelButtonText: 'Keep Ticket',

      customClass: {

        popup: 'remove-popup'

      }

    });

    if (!result.isConfirmed) {

      return;

    }

    this.deleteBooking(id);

  }


  /* =====================================
     REMOVE THROUGH DJANGO
  ===================================== */

  private deleteBooking(

    id: number

  ): void {

    this.isRemoving = true;

    this.errorMessage = '';

    this.cdr.markForCheck();

    this.apiService.removeBooking(id).subscribe({

      next: () => {

        this.cartItems =

          this.cartItems.filter(

            item => item.id !== id

          );

        this.isRemoving = false;

        this.cdr.markForCheck();

        void this.popup.fire({

          icon: 'success',

          title: 'Ticket Removed!',

          text:

            'Your ticket has been removed from the cart.',

          confirmButtonText: 'OK'

        });

      },

      error: (error) => {

        console.error(

          'Unable to remove booking:',

          error

        );

        this.errorMessage =

          'Unable to remove this ticket. Please try again.';

        this.isRemoving = false;

        this.cdr.markForCheck();

        void this.popup.fire({

          icon: 'error',

          title: 'Removal Failed!',

          text:

            'Unable to remove this ticket. Please try again.',

          confirmButtonText: 'OK'

        });

      }

    });

  }


  /* =====================================
     CLEAR CART CONFIRMATION
  ===================================== */

  async clearCart(): Promise<void> {

    if (

      this.cartItems.length === 0 ||

      this.isRemoving ||

      this.isCheckingOut ||

      this.isLoading

    ) {

      return;

    }

    const result = await this.popup.fire({

      icon: 'warning',

      title: 'Clear Your Cart?',

      text:

        'All selected tickets will be removed from your cart.',

      showCancelButton: true,

      confirmButtonText: 'Yes, Clear All',

      cancelButtonText: 'Keep Tickets',

      customClass: {

        popup: 'clear-cart-popup'

      }

    });

    if (!result.isConfirmed) {

      return;

    }

    this.removeAllBookings();

  }


  /* =====================================
     REMOVE ALL BOOKINGS
  ===================================== */

  private removeAllBookings(): void {

    const items = [...this.cartItems];

    if (items.length === 0) {

      return;

    }

    this.isRemoving = true;

    this.errorMessage = '';

    this.cdr.markForCheck();

    const requests = items.map(

      item =>

        this.apiService

          .removeBooking(item.id)

          .pipe(

            map(() => true),

            catchError(error => {

              console.error(

                'Unable to remove ticket:',

                item.id,

                error

              );

              return of(false);

            })

          )

    );

    forkJoin(requests).subscribe({

      next: (results) => {

        const removedIds = items

          .filter(

            (_, index) => results[index]

          )

          .map(item => item.id);

        this.cartItems =

          this.cartItems.filter(

            item =>

              !removedIds.includes(item.id)

          );

        this.isRemoving = false;

        this.cdr.markForCheck();

        if (

          removedIds.length !==

          items.length

        ) {

          this.errorMessage =

            'Some tickets could not be removed. Please try again.';

          this.cdr.markForCheck();

          void this.popup.fire({

            icon: 'warning',

            title: 'Partially Cleared',

            text:

              'Some tickets could not be removed. Please try again.',

            confirmButtonText: 'OK'

          });

          return;

        }

        void this.popup.fire({

          icon: 'success',

          title: 'Cart Cleared!',

          text:

            'All tickets have been removed from your cart.',

          confirmButtonText: 'OK'

        });

      },

      error: (error) => {

        console.error(

          'Unable to clear cart:',

          error

        );

        this.errorMessage =

          'Unable to clear the cart.';

        this.isRemoving = false;

        this.cdr.markForCheck();

        void this.popup.fire({

          icon: 'error',

          title: 'Unable to Clear Cart!',

          text:

            'Please try again.',

          confirmButtonText: 'OK'

        });

      }

    });

  }


  /* =====================================
     DIRECT DEMO PAYMENT USING SWEETALERT
  ===================================== */

  async proceedToCheckout(): Promise<void> {

    if (

      this.isCheckingOut ||

      this.isRemoving ||

      this.isLoading

    ) {

      return;

    }

    if (this.cartItems.length === 0) {

      await this.popup.fire({

        icon: 'warning',

        title: 'Your Cart is Empty!',

        text:

          'Please add a ticket before proceeding.',

        confirmButtonText: 'OK'

      });

      return;

    }

    this.countdownTick = Date.now();

    if (

      this.hasExpiredTickets() ||

      this.hasUnavailableTimers()

    ) {

      await this.showExpiredAlert();

      this.loadCart();

      return;

    }

    this.isCheckingOut = true;

    this.cdr.markForCheck();

    try {

      /* ===============================
         PAYMENT CONFIRMATION POPUP
      =============================== */

const result = await this.popup.fire({

  title: 'Confirm Your Payment',

  icon: 'question',

  iconHtml: `
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="42"
      height="42"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <rect x="2" y="5" width="20" height="14" rx="3"/>
      <path d="M2 10h20"/>
      <path d="M6 15h3"/>
      <path d="M15 15h3"/>
    </svg>
  `,

  html: `
    <div class="checkout-payment-content">

      <p class="checkout-payment-subtitle">
        Review your payment details before continuing.
      </p>

      <div class="checkout-payment-card">

        <div class="checkout-payment-label">
          TOTAL AMOUNT
        </div>

        <div class="checkout-payment-amount">
          ₹${this.grandTotal.toLocaleString('en-IN')}
        </div>

        <div class="checkout-payment-divider"></div>

        <div class="checkout-payment-detail">
          <span>Total Tickets</span>
          <strong>${this.totalTickets}</strong>
        </div>

        <div class="checkout-payment-detail">
          <span>Total Passengers</span>
          <strong>${this.totalPassengers}</strong>
        </div>

        <div class="checkout-payment-detail">
          <span>Convenience Fee</span>
          <strong>₹${this.convenienceFee}</strong>
        </div>

      </div>

      <div class="checkout-demo-notice">
        <span class="checkout-demo-check">✓</span>

        <span>
          This is a demo payment.
          No real money will be charged.
        </span>
      </div>

    </div>
  `,

  showCancelButton: true,

  confirmButtonText: 'Confirm Payment',

  cancelButtonText: 'Review Cart',

  reverseButtons: true,

  focusCancel: true,

  allowOutsideClick: false,

  buttonsStyling: false,

  customClass: {
    popup: 'checkout-popup',
    title: 'checkout-payment-title',
    htmlContainer: 'checkout-payment-description',
    icon: 'checkout-payment-icon',
    confirmButton: 'checkout-payment-confirm-btn',
    cancelButton: 'checkout-payment-cancel-btn',
    actions: 'checkout-payment-actions'
  }

});


      /* ===============================
         USER CANCELLED PAYMENT
      =============================== */

      if (!result.isConfirmed) {

        return;

      }


      /* ===============================
         CHECK EXPIRY AGAIN
      =============================== */

      this.countdownTick = Date.now();

      if (

        this.hasExpiredTickets() ||

        this.hasUnavailableTimers()

      ) {

        await this.showExpiredAlert();

        this.loadCart();

        return;

      }


      /* ===============================
         CONFIRM BOOKINGS IN DJANGO
      =============================== */

      const items = [...this.cartItems];

      const requests = items.map(

        item =>

          this.apiService

            .confirmBooking(item.id)

            .pipe(

              map(() => true),

              catchError(error => {

                console.error(

                  'Unable to confirm booking:',

                  item.id,

                  error

                );

                return of(false);

              })

            )

      );

      const results = await firstValueFrom(

        forkJoin(requests)

      );


      /* ===============================
         SUCCESSFUL BOOKINGS
      =============================== */

      const confirmedIds = items

        .filter(

          (_, index) => results[index]

        )

        .map(item => item.id);


      const failedCount =

        items.length - confirmedIds.length;


      this.cartItems =

        this.cartItems.filter(

          item =>

            !confirmedIds.includes(item.id)

        );

      this.cdr.markForCheck();


      /* ===============================
         ALL BOOKINGS FAILED
      =============================== */

      if (confirmedIds.length === 0) {

        await this.popup.fire({

          icon: 'error',

          title: 'Confirmation Failed!',

          text:

            'We could not confirm your tickets. Please check your cart and try again.',

          confirmButtonText: 'OK',

          customClass: {

            popup: 'error-popup'

          }

        });

        this.loadCart();

        return;

      }


      /* ===============================
         PARTIAL CONFIRMATION
      =============================== */

      if (failedCount > 0) {

        const partialResult =

          await this.popup.fire({

            icon: 'warning',

            title: 'Partially Confirmed!',

            html: `

              <p>

                <strong>

                  ${confirmedIds.length}

                </strong>

                ticket(s) confirmed.

              </p>

              <p>

                <strong>

                  ${failedCount}

                </strong>

                ticket(s) could not be confirmed.

              </p>

            `,

            showCancelButton: true,

            confirmButtonText:

              'View My Bookings',

            cancelButtonText:

              'Return to Cart'

          });

        if (partialResult.isConfirmed) {

          await this.router.navigate([

            '/my-bookings'

          ]);

        } else {

          this.loadCart();

        }

        return;

      }


      /* ===============================
         ALL BOOKINGS CONFIRMED
      =============================== */

      console.log(

        'All bookings confirmed successfully.'

      );

      await this.popup.fire({

        icon: 'success',

        title: 'Booking Confirmed!',

        text:

          'Your demo payment was successful. Your tickets are now confirmed.',

        confirmButtonText:

          'View My Bookings',

        customClass: {

          popup: 'success-popup'

        }

      });


      /* ===============================
         OPEN MY BOOKINGS PAGE
      =============================== */

      await this.router.navigate([

        '/my-bookings'

      ]);

    } catch (error) {

      console.error(

        'Payment confirmation error:',

        error

      );

      await this.popup.fire({

        icon: 'error',

        title: 'Confirmation Failed!',

        text:

          'We could not confirm your bookings. Please check your cart and try again.',

        confirmButtonText: 'OK',

        customClass: {

          popup: 'error-popup'

        }

      });

      this.loadCart();

    } finally {

      this.isCheckingOut = false;

      this.cdr.markForCheck();

    }

  }


  /* =====================================
     EXPIRED RESERVATION ALERT
  ===================================== */

  private async showExpiredAlert():

    Promise<void> {

    await this.popup.fire({

      icon: 'error',

      title: 'Reservation Expired!',

      text:

        'Your reservation has expired or its timer is unavailable. Please select your tickets again.',

      confirmButtonText: 'OK'

    });

  }


  /* =====================================
     PAGE LEAVE
  ===================================== */

  ionViewWillLeave(): void {

    this.isPageActive = false;

    this.stopTimer();

  }


  /* =====================================
     COMPONENT DESTROY
  ===================================== */

  ngOnDestroy(): void {

    this.isPageActive = false;

    this.stopTimer();

  }

}