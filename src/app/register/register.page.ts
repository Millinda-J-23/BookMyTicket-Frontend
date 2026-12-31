
import { CommonModule } from '@angular/common';
import {
  Component,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Router,
  RouterLink
} from '@angular/router';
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


// =====================================
// REGISTER COMPONENT
// =====================================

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

  ]

})

export class RegisterPage {


  // =====================================
  // ROUTER AND API SERVICE
  // =====================================

  private readonly router = inject(Router);

  private readonly apiService = inject(ApiService);


  // =====================================
  // FORM VARIABLES
  // =====================================

  name = '';

  email = '';

  phone = '';

  password = '';

  confirmPassword = '';


  // =====================================
  // PASSWORD VISIBILITY
  // =====================================

  showPassword = false;

  showConfirmPassword = false;


  // =====================================
  // LOADING STATE
  // =====================================

  isLoading = false;


  // =====================================
  // REGISTER ICONS
  // =====================================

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


  // =====================================
  // REUSABLE SWEETALERT FUNCTION
  // =====================================

  private showRegisterAlert(

    icon: 'success' | 'error' | 'warning' | 'info',

    title: string,

    text: string,

    confirmButtonText = 'Okay'

  ): Promise<any> {

    return Swal.fire({

      icon,

      title,

      text,

      confirmButtonText,

      confirmButtonColor: '#713bd1',

      background: '#ffffff',

      color: '#251b3d',

      heightAuto: false,

      buttonsStyling: true,

      allowOutsideClick: false,

      customClass: {

        popup: 'bookmyticket-popup'

      }

    });

  }


  // =====================================
  // SHOW / HIDE PASSWORD
  // =====================================

  togglePassword(): void {

    this.showPassword = !this.showPassword;

  }


  // =====================================
  // SHOW / HIDE CONFIRM PASSWORD
  // =====================================

  toggleConfirmPassword(): void {

    this.showConfirmPassword =
      !this.showConfirmPassword;

  }


  // =====================================
  // CREATE ACCOUNT FUNCTION
  // =====================================

  createAccount(): void {

    // Prevent duplicate requests

    if (this.isLoading) {

      return;

    }


    // =====================================
    // 1. CHECK EMPTY FIELDS
    // =====================================

    if (

      !this.name.trim() ||

      !this.email.trim() ||

      !this.phone.trim() ||

      !this.password ||

      !this.confirmPassword

    ) {

      this.showRegisterAlert(

        'warning',

        'Missing Details',

        'Please fill in all fields.',

        'Okay'

      );

      return;

    }


    // =====================================
    // 2. VALIDATE FULL NAME
    // =====================================

    const namePattern =
      /^[A-Za-z]+(?:[ .][A-Za-z]+)*\.?$/;

    if (!namePattern.test(this.name.trim())) {

      this.showRegisterAlert(

        'error',

        'Invalid Name',

        'Please enter a valid name. Initials are allowed.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 3. VALIDATE EMAIL
    // =====================================

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.email.trim())) {

      this.showRegisterAlert(

        'error',

        'Invalid Email',

        'Please enter a valid email address.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 4. VALIDATE PHONE NUMBER
    // =====================================

    const phonePattern = /^[0-9]{10}$/;

    if (!phonePattern.test(this.phone.trim())) {

      this.showRegisterAlert(

        'error',

        'Invalid Phone Number',

        'Please enter a valid 10-digit phone number.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 5. VALIDATE PASSWORD LENGTH
    // =====================================

    if (this.password.length < 8) {

      this.showRegisterAlert(

        'warning',

        'Weak Password',

        'Password must contain at least 8 characters.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 6. CONFIRM PASSWORD
    // =====================================

    if (this.password !== this.confirmPassword) {

      this.showRegisterAlert(

        'error',

        'Password Mismatch',

        'Password and Confirm Password do not match.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 7. START LOADING
    // =====================================

    this.isLoading = true;


    // =====================================
    // 8. CONNECT TO DJANGO REGISTRATION API
    // =====================================

    this.apiService.register({

      name: this.name.trim(),

      email: this.email.trim().toLowerCase(),

      phone: this.phone.trim(),

      password: this.password

    }).subscribe({

      // =================================
      // REGISTRATION SUCCESSFUL
      // =================================

      next: (response) => {

        this.isLoading = false;


        // Clear sensitive form values

        this.password = '';

        this.confirmPassword = '';

        this.showPassword = false;

        this.showConfirmPassword = false;


        // =================================
        // SUCCESS POPUP
        // =================================

        this.showRegisterAlert(

          'success',

          'Account Created!',

          response.message ||

            'Your BookMyTicket account has been created successfully.',

          'Go to Login'

        ).then((result) => {

          if (result.isConfirmed) {

            this.router.navigate(['/home']);

          }

        });

      },


      // =================================
      // REGISTRATION FAILED
      // =================================

      error: (error) => {

        this.isLoading = false;

        console.error('Registration error:', error);


        // =================================
        // GET BACKEND ERROR MESSAGE
        // =================================

        let message =
          'Unable to register. Please try again.';


        if (error.error?.email?.[0]) {

          message = error.error.email[0];

        }

        else if (error.error?.detail) {

          message = error.error.detail;

        }

        else if (error.error?.phone?.[0]) {

          message = error.error.phone[0];

        }

        else if (error.status === 400) {

          message =
            'Please check your details. Some information may already be registered.';

        }

        else if (error.status === 0) {

          message =
            'Cannot connect to Django. Check whether the backend is running.';

        }

        else if (error.status === 500) {

          message =
            'A server error occurred. Please try again later.';

        }


        // =================================
        // ERROR POPUP
        // =================================

        this.showRegisterAlert(

          'error',

          'Registration Failed',

          message,

          'Try Again'

        );

      }

    });

  }

}
