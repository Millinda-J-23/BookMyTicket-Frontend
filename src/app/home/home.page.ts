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

  private readonly router =
    inject(Router);

  private readonly apiService =
    inject(ApiService);


  // =====================================
  // FORM VARIABLES
  // =====================================

  email = '';

  password = '';

  showPassword = false;

  isLoading = false;


  // =====================================
  // SHOW / HIDE PASSWORD
  // =====================================

  togglePassword(): void {

    this.showPassword =
      !this.showPassword;

  }


  // =====================================
  // LOGIN FUNCTION
  // =====================================

  login(): void {

    // Prevent duplicate login requests

    if (this.isLoading) {

      return;

    }


    // =================================
    // 1. CHECK EMPTY FIELDS
    // =================================

    if (

      !this.email.trim() ||

      !this.password

    ) {

      Swal.fire({

        icon: 'warning',

        title: 'Missing Details',

        text:
          'Please enter both email and password.',

        confirmButtonColor: '#713bd1',

        heightAuto: false

      });

      return;

    }


    // =================================
    // 2. VALIDATE EMAIL
    // =================================

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (

      !emailPattern.test(

        this.email.trim()

      )

    ) {

      Swal.fire({

        icon: 'error',

        title: 'Invalid Email',

        text:
          'Please enter a valid email address.',

        confirmButtonColor: '#713bd1',

        heightAuto: false

      });

      return;

    }


    // =================================
    // 3. VALIDATE PASSWORD
    // =================================

    if (this.password.length < 8) {

      Swal.fire({

        icon: 'warning',

        title: 'Invalid Password',

        text:
          'Password must contain at least 8 characters.',

        confirmButtonColor: '#713bd1',

        heightAuto: false

      });

      return;

    }


    // =================================
    // 4. CONNECT TO DJANGO LOGIN API
    // =================================

    this.isLoading = true;

    this.apiService.login({

      email: this.email

        .trim()

        .toLowerCase(),

      password: this.password

    }).subscribe({

      // ===============================
      // LOGIN SUCCESS
      // ===============================

      next: (response) => {

        // Keep loading until user
        // confirms the success message

        // Clear password from form

        this.password = '';

        this.showPassword = false;


        // =================================
        // 5. CHECK ADMIN OR NORMAL USER
        // =================================

        const isAdmin =

          response.user.is_admin === true;


        // =================================
        // 6. SELECT DASHBOARD
        // =================================

        const destination = isAdmin

          ? '/admin'

          : '/dashboard';


        // =================================
        // 7. SHOW SUCCESS MESSAGE
        // =================================

        Swal.fire({

          icon: 'success',

          title: isAdmin

            ? 'Admin Login Successful!'

            : 'Login Successful!',

          text: isAdmin

            ? `Welcome ${response.user.name}! Opening Admin Dashboard.`

            : `Welcome ${response.user.name}!`,

          confirmButtonText: isAdmin

            ? 'Go to Admin Dashboard'

            : 'Go to Dashboard',

          confirmButtonColor: '#713bd1',

          heightAuto: false,

          allowOutsideClick: false,

          allowEscapeKey: false

        }).then((result) => {

          if (result.isConfirmed) {

            // =========================
            // ADMIN    -> /admin
            // USER     -> /dashboard
            // =========================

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


      // ===============================
      // LOGIN FAILED
      // ===============================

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


        // Show error message

        Swal.fire({

          icon: 'error',

          title: 'Login Failed',

          text: message,

          confirmButtonText: 'Try Again',

          confirmButtonColor: '#713bd1',

          heightAuto: false

        });

      }

    });

  }

}