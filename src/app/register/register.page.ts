import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent,
  IonInput,
  IonItem,
  IonButton,
  IonIcon,
  IonLabel
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  personOutline,
  mailOutline,
  callOutline,
  lockClosedOutline,
  shieldCheckmarkOutline,
  arrowForwardOutline,
  eyeOutline,
  eyeOffOutline,
  ticketOutline,
  checkmarkCircleOutline
} from 'ionicons/icons';
import Swal from 'sweetalert2';

import { ApiService } from '../services/api';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonInput,
    IonItem,
    IonButton,
    IonIcon,
    IonLabel
  ],
})

export class RegisterPage {

  /* =========================================
     ROUTER AND API SERVICE
  ========================================= */

  private readonly router = inject(Router);
  private readonly apiService = inject(ApiService);

  /* =========================================
     FORM VARIABLES
  ========================================= */

  name = '';
  email = '';
  phone = '';
  password = '';
  confirmPassword = '';

  /* =========================================
     PASSWORD VISIBILITY
  ========================================= */

  showPassword = false;
  showConfirmPassword = false;

  /* =========================================
     LOADING STATE
  ========================================= */

  isLoading = false;

  /* =========================================
     REGISTER ICONS
  ========================================= */

  constructor() {

    addIcons({
      personOutline,
      mailOutline,
      callOutline,
      lockClosedOutline,
      shieldCheckmarkOutline,
      arrowForwardOutline,
      eyeOutline,
      eyeOffOutline,
      ticketOutline,
      checkmarkCircleOutline
    });

  }

  /* =========================================
     SHOW / HIDE PASSWORD
  ========================================= */

  togglePassword(): void {

    this.showPassword = !this.showPassword;

  }

  /* =========================================
     SHOW / HIDE CONFIRM PASSWORD
  ========================================= */

  toggleConfirmPassword(): void {

    this.showConfirmPassword =
      !this.showConfirmPassword;

  }

  /* =========================================
     CREATE ACCOUNT FUNCTION
  ========================================= */

  createAccount(): void {

    // Prevent duplicate registration requests

    if (this.isLoading) {
      return;
    }

    /* 1. CHECK EMPTY FIELDS */

    if (
      !this.name.trim() ||
      !this.email.trim() ||
      !this.phone.trim() ||
      !this.password ||
      !this.confirmPassword
    ) {

      Swal.fire({

        icon: 'warning',
        title: 'Missing Details',
        text: 'Please fill in all fields.',
        heightAuto: false

      });

      return;

    }

    /* 2. VALIDATE FULL NAME */

    const namePattern =
      /^[A-Za-z]+(?:[ .][A-Za-z]+)*\.?$/;

    if (!namePattern.test(this.name.trim())) {

      Swal.fire({

        icon: 'error',
        title: 'Invalid Name',
        text: 'Please enter a valid name. Initials are allowed.',
        heightAuto: false

      });

      return;

    }

    /* 3. VALIDATE EMAIL */

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.email.trim())) {

      Swal.fire({

        icon: 'error',
        title: 'Invalid Email',
        text: 'Please enter a valid email address.',
        heightAuto: false

      });

      return;

    }

    /* 4. VALIDATE PHONE NUMBER */

    const phonePattern = /^[0-9]{10}$/;

    if (!phonePattern.test(this.phone.trim())) {

      Swal.fire({

        icon: 'error',
        title: 'Invalid Phone Number',
        text: 'Please enter a valid 10-digit phone number.',
        heightAuto: false

      });

      return;

    }

    /* 5. VALIDATE PASSWORD LENGTH */

    if (this.password.length < 8) {

      Swal.fire({

        icon: 'warning',
        title: 'Weak Password',
        text: 'Password must contain at least 8 characters.',
        heightAuto: false

      });

      return;

    }

    /* 6. CONFIRM PASSWORD */

    if (this.password !== this.confirmPassword) {

      Swal.fire({

        icon: 'error',
        title: 'Password Mismatch',
        text: 'Password and Confirm Password do not match.',
        heightAuto: false

      });

      return;

    }

    /* 7. START LOADING */

    this.isLoading = true;

    /* 8. CONNECT TO DJANGO REGISTRATION API */

    this.apiService.register({

      name: this.name.trim(),
      email: this.email.trim(),
      phone: this.phone.trim(),
      password: this.password

    }).subscribe({

      /* REGISTRATION SUCCESSFUL */

      next: (response) => {

        this.isLoading = false;

        Swal.fire({

          icon: 'success',

          title: 'Registration Successful!',

          text:
            response.message ||
            'Your BookMyTicket account has been created.',

          heightAuto: false,

          confirmButtonText: 'Go to Login',

          confirmButtonColor: '#713bd1',

          allowOutsideClick: false

        }).then((result) => {

          if (result.isConfirmed) {

            this.router.navigate(['/home']);

          }

        });

      },

      /* REGISTRATION FAILED */

      error: (error) => {

        this.isLoading = false;

        console.error('Registration error:', error);

        Swal.fire({

          icon: 'error',

          title: 'Registration Failed',

          text:
            error.error?.email?.[0] ||
            error.error?.detail ||
            'Unable to register. Please try again.',

          heightAuto: false,

          confirmButtonColor: '#713bd1'

        });

      }

    });

  }

}