import {
  Component,
  inject,
  type OnInit
} from '@angular/core';
import {
  FormsModule
} from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import {
  IonContent,
  IonIcon
} from '@ionic/angular';
import {
  addIcons
} from 'ionicons';
import {
  airplaneOutline,
  arrowBackOutline,
  calendarOutline,
  locationOutline,
  peopleOutline,
  searchOutline,
  shieldCheckmarkOutline,
  swapHorizontalOutline,
  timeOutline,
  briefcaseOutline,
  walletOutline
} from 'ionicons/icons';


@Component({

  selector: 'app-flight',

  templateUrl: './flight.page.html',

  styleUrls: ['./flight.page.scss'],

  standalone: true,

  imports: [

    FormsModule,

    IonContent,

    IonIcon,

    RouterLink

  ]

})


export class FlightPage implements OnInit {

  private readonly router = inject(Router);

  private readonly route = inject(ActivatedRoute);


  // =========================================
  // FLIGHT DETAILS
  // =========================================

  from = '';

  to = '';

  date = '';

  returnDate = '';

  passengers = 1;

  tripType = 'oneway';

  travelClass = 'Economy';


  // =========================================
  // MINIMUM JOURNEY DATE
  // =========================================

  minDate = this.getTodayDate();


  // =========================================
  // REGISTER IONIC ICONS
  // =========================================

  constructor() {

    addIcons({

      airplaneOutline,

      arrowBackOutline,

      calendarOutline,

      locationOutline,

      peopleOutline,

      searchOutline,

      shieldCheckmarkOutline,

      swapHorizontalOutline,

      timeOutline,

      briefcaseOutline,

      walletOutline

    });

  }


  // =========================================
  // PAGE INITIALIZATION
  // =========================================

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {

      this.from = params['from'] || '';

      this.to = params['to'] || '';

    });

  }


  // =========================================
  // GET TODAY'S DATE
  // =========================================

  getTodayDate(): string {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(

      today.getMonth() + 1

    ).padStart(2, '0');

    const day = String(

      today.getDate()

    ).padStart(2, '0');

    return `${year}-${month}-${day}`;

  }


  // =========================================
  // SWAP DEPARTURE AND DESTINATION
  // =========================================

  swapCities(): void {

    const temp = this.from;

    this.from = this.to;

    this.to = temp;

  }


  // =========================================
  // PASSENGER COUNTER
  // =========================================

  changePassengers(value: number): void {

    const newCount = this.passengers + value;

    if (newCount >= 1 && newCount <= 10) {

      this.passengers = newCount;

    }

  }


  // =========================================
  // POPULAR DESTINATION SELECTION
  // =========================================

  selectDestination(city: string): void {

    this.to = city;

    document
      .getElementById('flightFrom')
      ?.focus();

  }


  // =========================================
  // SEARCH FLIGHTS
  // =========================================

  searchFlights(): void {


    // Check empty fields

    if (

      !this.from.trim() ||

      !this.to.trim() ||

      !this.date

    ) {

      alert('Please enter all flight details.');

      return;

    }


    // Check same cities

    if (

      this.from.trim().toLowerCase() ===

      this.to.trim().toLowerCase()

    ) {

      alert(

        'Departure and destination cannot be the same.'

      );

      return;

    }


    // Check departure date

    if (this.date < this.minDate) {

      alert(

        'Please select a valid departure date.'

      );

      return;

    }


    // Check passenger count

    if (

      this.passengers < 1 ||

      this.passengers > 10

    ) {

      alert(

        'Select between 1 and 10 passengers.'

      );

      return;

    }


    // Check return date

    if (this.tripType === 'roundtrip') {


      if (!this.returnDate) {

        alert(

          'Please select your return date.'

        );

        return;

      }


      if (this.returnDate < this.date) {

        alert(

          'Return date cannot be before departure date.'

        );

        return;

      }

    }


    // Navigate to search results

    this.router.navigate(

      ['/search-results'],

      {

        queryParams: {

          travelType: 'flight',

          tripType: this.tripType,

          from: this.from.trim(),

          to: this.to.trim(),

          date: this.date,

          returnDate:

            this.tripType === 'roundtrip'

              ? this.returnDate

              : '',

          passengers: this.passengers,

          travelClass: this.travelClass

        }

      }

    );

  }

}