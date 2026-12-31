
import { CommonModule } from '@angular/common';
import { Component, inject, type OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  cardOutline,
  shieldCheckmarkOutline,
  arrowBackOutline,
  checkmarkCircleOutline,
  ticketOutline,
  lockClosedOutline
} from 'ionicons/icons';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

import {
  ApiService,
  type BookingResponse
} from '../services/api';

@Component({
  selector: 'app-checkout',
  standalone: true,
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon
  ]
})
export class CheckoutPage implements OnInit {

  private readonly api = inject(ApiService);
  private readonly router = inject(Router);

  bookings: BookingResponse[] = [];

  isLoading = false;
  isProcessing = false;
  errorMessage = '';

  paymentMethod = 'UPI';

  convenienceFee = 50;

  // =====================================
  // PRICE CALCULATIONS
  // =====================================

  get ticketAmount(): number {
    return this.bookings.reduce(
      (total, booking) =>
        total + Number(
          booking.total_price || booking.price || 0
        ),
      0
    );
  }

  get grandTotal(): number {
    return this.bookings.length > 0
      ? this.ticketAmount + this.convenienceFee
      : 0;
  }

  // =====================================
  // INITIALIZATION
  // =====================================

  ngOnInit(): void {

    addIcons({
      cardOutline,
      shieldCheckmarkOutline,
      arrowBackOutline,
      checkmarkCircleOutline,
      ticketOutline,
      lockClosedOutline
    });

    this.loadCart();
  }

  // =====================================
  // LOAD CART BOOKINGS
  // =====================================

  loadCart(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.api.getCart().subscribe({

      next: (response) => {

        this.bookings = Array.isArray(response)
          ? response.filter(
              booking => booking.status === 'cart'
            )
          : [];

        this.isLoading = false;

        if (this.bookings.length === 0) {
          this.errorMessage =
            'Your cart is empty. Please add a booking first.';
        }

      },

      error: (error) => {

        console.error('Checkout cart error:', error);

        this.bookings = [];

        this.errorMessage =
          'Unable to load your cart. Please try again.';

        this.isLoading = false;

      }

    });

  }

  // =====================================
  // PAYMENT CONFIRMATION
  // =====================================

  async processPayment(): Promise<void> {

    if (
      this.bookings.length === 0 ||
      this.isProcessing ||
      this.isLoading
    ) {
      return;
    }

    const result = await Swal.fire({

      icon: 'question',

      title: 'Confirm Payment?',

      html: `
        <p>
          You are confirming a demo payment of
          <strong>₹${this.grandTotal.toLocaleString('en-IN')}</strong>.
        </p>
        <p>
          This is a demonstration only.
          No real money will be charged.
        </p>
      `,

      showCancelButton: true,

      confirmButtonText: 'Confirm Demo Payment',

      cancelButtonText: 'Cancel',

      reverseButtons: true,

      allowOutsideClick: false,

      customClass: {
        popup: 'checkout-popup'
      }

    });

    if (!result.isConfirmed) {
      return;
    }

    this.confirmAllBookings();

  }

  // =====================================
  // CONFIRM ALL BOOKINGS IN DJANGO
  // =====================================

  private confirmAllBookings(): void {

    if (this.bookings.length === 0) {
      return;
    }

    this.isProcessing = true;
    this.errorMessage = '';

    const confirmationRequests = this.bookings.map(
      booking => this.api.confirmBooking(booking.id)
    );

    forkJoin(confirmationRequests).subscribe({

      next: async (response) => {

        console.log(
          'Confirmed bookings:',
          response
        );

        this.isProcessing = false;

        await this.showSuccessAlert();

      },

      error: async (error) => {

        console.error(
          'Booking confirmation error:',
          error
        );

        this.isProcessing = false;

        // Reload from Django because some bookings
        // may already have been confirmed.
        this.loadCart();

        await this.showErrorAlert();

      }

    });

  }

  // =====================================
  // SUCCESS POPUP
  // =====================================

  private async showSuccessAlert(): Promise<void> {

    await Swal.fire({

      icon: 'success',

      title: 'Booking Confirmed!',

      text:
        'Your demo payment was successful. Your bookings are now confirmed.',

      confirmButtonText: 'View My Bookings',

      allowOutsideClick: false,

      customClass: {
        popup: 'success-popup'
      }

    });

    await this.router.navigate(['/my-bookings']);

  }

  // =====================================
  // ERROR POPUP
  // =====================================

  private async showErrorAlert(): Promise<void> {

    await Swal.fire({

      icon: 'error',

      title: 'Confirmation Failed',

      text:
        'We could not confirm all your bookings. Please check your cart and try again.',

      confirmButtonText: 'OK',

      customClass: {
        popup: 'error-popup'
      }

    });

  }

}
