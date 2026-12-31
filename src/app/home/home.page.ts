
import {
  Component,
  inject
} from '@angular/core';
import {
  FormsModule
} from '@angular/forms';
import {
  Router,
  RouterLink
} from '@angular/router';
import {
  IonButton,
  IonContent,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonSpinner
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  arrowForwardOutline,
  shieldCheckmarkOutline
} from 'ionicons/icons';
import Swal from 'sweetalert2';

import { ApiService } from '../services/api';


// =====================================
// REGISTER ICONS
// =====================================

addIcons({

  mailOutline,
  lockClosedOutline,
  eyeOutline,
  eyeOffOutline,
  arrowForwardOutline,
  shieldCheckmarkOutline

});


// =====================================
// HOME COMPONENT
// =====================================

@Component({

  selector: 'app-home',

  templateUrl: './home.page.html',

  styleUrls: ['./home.page.scss'],

  standalone: true,

  imports: [

    FormsModule,
    RouterLink,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonIcon,
    IonSpinner

  ]

})

export class HomePage {

  // =====================================
  // ROUTER AND API SERVICE
  // =====================================

  private readonly router = inject(Router);

  private readonly apiService = inject(ApiService);


  // =====================================
  // FORM VARIABLES
  // =====================================

  email = '';

  password = '';

  showPassword = false;

  isLoading = false;


  // =====================================
  // REUSABLE SWEETALERT FUNCTION
  // =====================================

  private showLoginAlert(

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
  // LOGIN FUNCTION
  // =====================================

  login(): void {

    // Prevent duplicate requests

    if (this.isLoading) {

      return;

    }


    // =====================================
    // 1. CHECK EMPTY FIELDS
    // =====================================

    if (

      !this.email.trim() ||

      !this.password

    ) {

      this.showLoginAlert(

        'warning',

        'Missing Details',

        'Please enter both email and password.',

        'Okay'

      );

      return;

    }


    // =====================================
    // 2. VALIDATE EMAIL
    // =====================================

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(this.email.trim())) {

      this.showLoginAlert(

        'error',

        'Invalid Email',

        'Please enter a valid email address.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 3. VALIDATE PASSWORD
    // =====================================

    if (this.password.length < 8) {

      this.showLoginAlert(

        'warning',

        'Invalid Password',

        'Password must contain at least 8 characters.',

        'Try Again'

      );

      return;

    }


    // =====================================
    // 4. START LOADING
    // =====================================

    this.isLoading = true;


    // =====================================
    // 5. CONNECT TO DJANGO LOGIN API
    // =====================================

    this.apiService.login({

      email: this.email.trim().toLowerCase(),

      password: this.password

    }).subscribe({

      // =================================
      // LOGIN SUCCESS
      // =================================

      next: (response) => {

        // Clear password

        this.password = '';

        this.showPassword = false;


        // =================================
        // 6. CHECK ADMIN OR NORMAL USER
        // =================================

        const isAdmin =
          response.user.is_admin === true;


        // =================================
        // 7. SELECT DASHBOARD
        // =================================

        const destination = isAdmin

          ? '/admin'

          : '/dashboard';


        // =================================
        // 8. SUCCESS POPUP
        // =================================

        this.showLoginAlert(

          'success',

          isAdmin

            ? 'Welcome, Administrator!'

            : 'Welcome Back!',

          isAdmin

            ? `Hello ${response.user.name}! Your admin dashboard is ready.`

            : `Hello ${response.user.name}! You have logged in successfully.`,

          isAdmin

            ? 'Open Admin Dashboard'

            : 'Go to Dashboard'

        ).then((result) => {

          if (result.isConfirmed) {

            // ADMIN -> /admin
            // USER  -> /dashboard

            this.router.navigateByUrl(

              destination,

              { replaceUrl: true }

            ).finally(() => {

              this.isLoading = false;

            });

          } else {

            this.isLoading = false;

          }

        }).catch(() => {

          this.isLoading = false;

        });

      },


      // =================================
      // LOGIN FAILED
      // =================================

      error: (error) => {

        this.isLoading = false;

        let message =
          'Unable to login. Please try again.';


        // Invalid email or password

        if (

          error.status === 400 ||

          error.status === 401

        ) {

          message =
            'Invalid email or password. Please try again.';

        }


        // Permission denied

        else if (error.status === 403) {

          message =
            'You do not have permission to login.';

        }


        // Django connection error

        else if (error.status === 0) {

          message =
            'Cannot connect to Django. Check whether the backend is running.';

        }


        // Django server error

        else if (error.status === 500) {

          message =
            'A server error occurred. Please try again later.';

        }


        // Show error popup

        this.showLoginAlert(

          'error',

          'Login Failed',

          message,

          'Try Again'

        );

      }

    });

  }

}
