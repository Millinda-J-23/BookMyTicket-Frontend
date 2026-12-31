import { CommonModule } from '@angular/common';
import {
  Component,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import {
  Router,
  RouterLink
} from '@angular/router';
import {
  IonContent,
  IonIcon,
  type ViewWillEnter
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  personOutline,
  mailOutline,
  callOutline,
  shieldCheckmarkOutline,
  ticketOutline,
  airplaneOutline,
  busOutline,
  trainOutline,
  arrowBackOutline,
  arrowForwardOutline,
  logOutOutline,
  checkmarkCircleOutline,
  refreshOutline
} from 'ionicons/icons';
import {
  finalize,
  timeout
} from 'rxjs';
import Swal from 'sweetalert2';

import {
  ApiService,
  type UserProfile
} from '../services/api';


/* =========================================
   PROFILE COMPONENT
========================================= */

@Component({

  selector: 'app-profile',

  templateUrl: './profile.page.html',

  styleUrls: ['./profile.page.scss'],

  standalone: true,

  imports: [

    CommonModule,

    RouterLink,

    IonContent,

    IonIcon

  ]

})


export class ProfilePage
  implements ViewWillEnter {


  /* =========================================
     SERVICES
  ========================================= */

  private readonly router =
    inject(Router);

  private readonly apiService =
    inject(ApiService);

  private readonly cdr =
    inject(ChangeDetectorRef);


  /* =========================================
     PROFILE VARIABLES
  ========================================= */

  user: UserProfile = {

    id: 0,

    name: '',

    email: '',

    phone: '',

    is_admin: false

  };


  isLoading = true;

  isLoggingOut = false;

  errorMessage = '';

  private isRequestActive = false;


  /* =========================================
     REGISTER ICONS
  ========================================= */

  constructor() {

    addIcons({

      personOutline,

      mailOutline,

      callOutline,

      shieldCheckmarkOutline,

      ticketOutline,

      airplaneOutline,

      busOutline,

      trainOutline,

      arrowBackOutline,

      arrowForwardOutline,

      logOutOutline,

      checkmarkCircleOutline,

      refreshOutline

    });

  }


  /* =========================================
     LOAD PROFILE WHEN PAGE OPENS
  ========================================= */

  ionViewWillEnter(): void {

    this.loadProfile();

  }


  /* =========================================
     GET PROFILE FROM DJANGO
  ========================================= */

  loadProfile(): void {


    // Prevent overlapping requests

    if (this.isRequestActive) {

      return;

    }


    // Check whether user is logged in

    if (!this.apiService.isLoggedIn()) {

      this.isLoading = false;

      this.cdr.detectChanges();

      this.router.navigate(['/home'], {

        replaceUrl: true

      });

      return;

    }


    // Start loading

    this.isRequestActive = true;

    this.isLoading = true;

    this.errorMessage = '';

    this.cdr.detectChanges();


    // Connect to Django profile API

    this.apiService.getProfile()

      .pipe(

        timeout(15000),

        finalize(() => {

          this.isRequestActive = false;

          this.isLoading = false;

          this.cdr.detectChanges();

        })

      )

      .subscribe({


        /* SUCCESS */

        next: (response) => {

          console.log(

            'Profile API response:',

            response

          );


          // Check response

          if (!response) {

            this.errorMessage =

              'Profile data is empty.';

            return;

          }


          // Store user information

          this.user = {

            id: response.id ?? 0,

            name: response.name ?? '',

            email: response.email ?? '',

            phone: response.phone ?? '',

            is_admin: response.is_admin

          };


          this.cdr.detectChanges();

        },


        /* ERROR */

        error: (error) => {

          console.error(

            'Profile loading error:',

            error

          );


          // Invalid or expired token

          if (error.status === 401) {

            this.apiService.clearToken();

            this.router.navigate(['/home'], {

              replaceUrl: true

            });

            return;

          }


          // Timeout

          if (error.name === 'TimeoutError') {

            this.errorMessage =

              'Server is taking too long to respond. Please try again.';

            return;

          }


          // Network or Django error

          this.errorMessage =

            'Unable to load your profile. Please try again.';

        }

      });

  }


  /* =========================================
     GET USER INITIALS
  ========================================= */

  getInitials(): string {


    if (!this.user.name?.trim()) {

      return 'U';

    }


    return this.user.name

      .trim()

      .split(/\s+/)

      .slice(0, 2)

      .map(

        word => word.charAt(0).toUpperCase()

      )

      .join('');

  }


  /* =========================================
     LOGOUT CONFIRMATION
  ========================================= */

  async logout(): Promise<void> {


    // Prevent repeated logout clicks

    if (this.isLoggingOut) {

      return;

    }


    // Show confirmation popup

    const result = await Swal.fire({

      title: 'Logout?',

      text: 'Are you sure you want to logout?',

      icon: 'question',

      showCancelButton: true,

      confirmButtonText: 'Yes, Logout',

      cancelButtonText: 'Cancel',

      confirmButtonColor: '#713bd1',

      cancelButtonColor: '#777777',

      heightAuto: false

    });


    // User selected Cancel

    if (!result.isConfirmed) {

      return;

    }


    // Start logout

    this.isLoggingOut = true;

    this.cdr.detectChanges();


    // Connect to Django logout API

    this.apiService.logout()

      .pipe(

        timeout(15000),

        finalize(() => {

          this.isLoggingOut = false;

          this.cdr.detectChanges();

        })

      )

      .subscribe({


        /* SUCCESS */

        next: () => {

          this.finishLogout();

        },


        /* ERROR */

        error: (error) => {

          console.error(

            'Logout error:',

            error

          );


          Swal.fire({

            icon: 'error',

            title: 'Logout Failed',

            text:

              'Unable to logout. Please try again.',

            confirmButtonColor: '#713bd1',

            heightAuto: false

          });

        }

      });

  }


  /* =========================================
     AFTER SUCCESSFUL LOGOUT
  ========================================= */

  private finishLogout(): void {


    // Clear displayed profile

    this.user = {

      id: 0,

      name: '',

      email: '',

      phone: '',

      is_admin: false

    };


    this.isLoggingOut = false;


    // Success popup

    Swal.fire({

      icon: 'success',

      title: 'Logged Out!',

      text:

        'You have successfully logged out.',

      timer: 1500,

      showConfirmButton: false,

      heightAuto: false

    });


    // Redirect to login page

    this.router.navigate(['/home'], {

      replaceUrl: true

    });

  }

}