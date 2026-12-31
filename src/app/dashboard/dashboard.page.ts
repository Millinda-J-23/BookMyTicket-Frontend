import { CommonModule } from '@angular/common';
import {
  Component,
  inject
} from '@angular/core';
import {
  FormsModule
} from '@angular/forms';
import {
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';
import {
  IonContent,
  IonIcon,
  AlertController
} from '@ionic/angular';
import {
  addIcons
} from 'ionicons';
import {
  airplaneOutline,
  arrowForwardOutline,
  briefcaseOutline,
  busOutline,
  calendarOutline,
  flashOutline,
  homeOutline,
  locationOutline,
  navigateOutline,
  peopleOutline,
  personCircleOutline,
  phonePortraitOutline,
  searchOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  ticketOutline,
  trainOutline, cartOutline } from 'ionicons/icons';


type TravelType =
  | 'flight'
  | 'bus'
  | 'train';

type TripType =
  | 'one-way'
  | 'round-trip';


@Component({

  selector: 'app-dashboard',

  templateUrl: './dashboard.page.html',

  styleUrls: ['./dashboard.page.scss'],

  standalone: true,

  imports: [

    CommonModule,

    FormsModule,

    RouterLink,

    RouterLinkActive,

    IonContent,

    IonIcon

  ]

})


export class DashboardPage {

  private router = inject(Router);

  private alertController =
    inject(AlertController);


  /* =========================================
     DEFAULT VALUES
  ========================================= */

  travelType: TravelType = 'flight';

  tripType: TripType = 'one-way';

  from = 'Chennai';

  to = 'Bengaluru';

  today = this.getTodayDate();

  journeyDate = this.getTodayDate();

  returnDate = this.getTodayDate();

  passengers = 1;

  travelClass = 'Economy';


  /* =========================================
     AVAILABLE CITIES
  ========================================= */

  cities: string[] = [

    'Chennai',

    'Bengaluru',

    'Mumbai',

    'Delhi',

    'Hyderabad',

    'Coimbatore',

    'Madurai',

    'Thoothukudi',

    'Kochi',

    'Trichy',

    'Salem',

    'Pune',

    'Kolkata',

    'Goa'

  ];


  /* =========================================
     CONSTRUCTOR
  ========================================= */

  constructor() {

    addIcons({airplaneOutline,homeOutline,ticketOutline,personCircleOutline,cartOutline,sparklesOutline,locationOutline,navigateOutline,busOutline,trainOutline,calendarOutline,peopleOutline,briefcaseOutline,searchOutline,arrowForwardOutline,flashOutline,shieldCheckmarkOutline,phonePortraitOutline});

  }


  /* =========================================
     GET CURRENT DATE
  ========================================= */

  getTodayDate(): string {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, '0');

    const day = String(
      date.getDate()
    ).padStart(2, '0');

    return `${year}-${month}-${day}`;

  }


  /* =========================================
     SELECT TRANSPORT TYPE
  ========================================= */

  selectTravelType(
    type: TravelType
  ): void {

    this.travelType = type;

    if (type !== 'flight') {

      this.tripType = 'one-way';

    }

  }


  /* =========================================
     UPDATE JOURNEY DATE
  ========================================= */

  updateJourneyDate(
    date: string
  ): void {

    this.journeyDate = date;

    if (
      this.returnDate < this.journeyDate
    ) {

      this.returnDate = this.journeyDate;

    }

  }


  /* =========================================
     SEARCH JOURNEY
  ========================================= */

  async searchTravel(): Promise<void> {

    this.today = this.getTodayDate();


    /* VALIDATE CITIES */

    if (!this.from || !this.to) {

      await this.showAlert(

        'Missing Location',

        'Please select your departure and destination cities.'

      );

      return;

    }


    /* SAME CITY VALIDATION */

    if (this.from === this.to) {

      await this.showAlert(

        'Invalid Journey',

        'Departure and destination cities must be different.'

      );

      return;

    }


    /* DEPARTURE DATE VALIDATION */

    if (
      !this.journeyDate ||
      this.journeyDate < this.today
    ) {

      await this.showAlert(

        'Invalid Departure Date',

        'Please select today or a future date.'

      );

      return;

    }


    /* RETURN DATE VALIDATION */

    if (
      this.travelType === 'flight' &&
      this.tripType === 'round-trip'
    ) {

      if (
        !this.returnDate ||
        this.returnDate < this.journeyDate
      ) {

        await this.showAlert(

          'Invalid Return Date',

          'Return date must be the same as or after the departure date.'

        );

        return;

      }

    }


    /* PASSENGER VALIDATION */

    if (
      !Number.isInteger(this.passengers) ||
      this.passengers < 1 ||
      this.passengers > 6
    ) {

      await this.showAlert(

        'Invalid Passengers',

        'Please select between 1 and 6 passengers.'

      );

      return;

    }


    /* NAVIGATE TO SEARCH RESULTS */

    await this.router.navigate(

      ['/search-results'],

      {

        queryParams: {

          travelType: this.travelType,

          from: this.from,

          to: this.to,

          date: this.journeyDate,

          returnDate:
            this.travelType === 'flight' &&
            this.tripType === 'round-trip'
              ? this.returnDate
              : '',

          passengers: this.passengers,

          tripType:
            this.travelType === 'flight'
              ? this.tripType
              : 'one-way',

          travelClass:
            this.travelType === 'flight'
              ? this.travelClass
              : ''

        }

      }

    );

  }


  /* =========================================
     OPEN TRANSPORT PAGE
  ========================================= */

  async openBooking(

    type: TravelType

  ): Promise<void> {

    const routes: Record<
      TravelType,
      string
    > = {

      flight: '/flight',

      bus: '/bus',

      train: '/train'

    };

    await this.router.navigate([

      routes[type]

    ]);

  }


  /* =========================================
     SHOW ALERT
  ========================================= */

  async showAlert(

    header: string,

    message: string

  ): Promise<void> {

    const alert =

      await this.alertController.create({

        header,

        message,

        buttons: ['OK']

      });

    await alert.present();

  }

}