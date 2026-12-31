import { CommonModule } from '@angular/common';
import {
  type AfterViewInit,
  Component,
  type ElementRef,
  type OnDestroy,
  ViewChild,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  Router,
  RouterLink
} from '@angular/router';
import {
  AlertController,
  IonContent,
  IonIcon
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  airplaneOutline,
  arrowBackOutline,
  arrowForwardOutline,
  checkmarkCircleOutline,
  gridOutline,
  personOutline,
  walletOutline,
  ticketOutline,
  calendarOutline,
  peopleOutline,
  documentTextOutline,
  briefcaseOutline,
  cartOutline,
  receiptOutline,
  refreshOutline,
  timeOutline,
  informationCircleOutline,
  arrowUpOutline, headsetOutline } from 'ionicons/icons';
import * as THREE from 'three';
import { OrbitControls } from
  'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from
  'three/examples/jsm/loaders/GLTFLoader.js';

import {
  ApiService,
  type BookingData,
  type PassengerGender
} from '../services/api';


@Component({

  selector: 'app-flightbooking',

  templateUrl: './flightbooking.page.html',

  styleUrls: ['./flightbooking.page.scss'],

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonIcon
  ]

})


export class FlightbookingPage
  implements AfterViewInit, OnDestroy {

  private readonly route = inject(ActivatedRoute);

  private readonly router = inject(Router);

  private readonly apiService = inject(ApiService);

  private readonly alertController =
    inject(AlertController);


  // =========================================
  // 3D AIRPLANE
  // =========================================

  @ViewChild('airplaneCanvas')
  airplaneCanvas?: ElementRef<HTMLCanvasElement>;

  @ViewChild('airplaneViewer')
  airplaneViewer?: ElementRef<HTMLDivElement>;

  private scene?: THREE.Scene;

  private camera?: THREE.PerspectiveCamera;

  private renderer?: THREE.WebGLRenderer;

  private controls?: OrbitControls;

  private airplane?: THREE.Group;

  private resizeObserver?: ResizeObserver;

  private animationId?: number;

  private isDestroyed = false;

  private pageActive = false;

  private modelRequest = 0;

  modelLoaded = false;

  modelError = false;

  autoRotate = true;


  // =========================================
  // FLIGHT DETAILS
  // =========================================

  airline = '';

  flightNumber = '';

  departure = '';

  arrival = '';

  duration = '';

  stops = '';

  from = '';

  to = '';

  date = '';

  passengers = 1;

  travelClass = 'Economy';

  price = 0;

  seatsAvailable = 0;


  // =========================================
  // PASSENGER DETAILS
  // =========================================

  passengerName = '';

  age: number | null = null;

  gender: PassengerGender | '' = '';

  email = '';

  phone = '';


  // =========================================
  // BOOKING STATUS
  // =========================================

  currentStep = 1;

  bookingConfirmed = false;

  isSaving = false;


  // =========================================
  // SEAT DETAILS
  // =========================================

  selectedSeats: string[] = [];

  bookedSeats: string[] = [
    '1B',
    '2C',
    '3A',
    '3F',
    '4D',
    '5B',
    '6E',
    '7C'
  ];

  seatRows: number[] = [
    1, 2, 3, 4, 5, 6, 7, 8
  ];

  seatColumns: string[] = [
    'A', 'B', 'C', 'D', 'E', 'F'
  ];


  // =========================================
  // CONSTRUCTOR
  // =========================================

  constructor() {

    addIcons({airplaneOutline,personOutline,gridOutline,checkmarkCircleOutline,receiptOutline,informationCircleOutline,headsetOutline,arrowBackOutline,arrowForwardOutline,walletOutline,ticketOutline,calendarOutline,peopleOutline,documentTextOutline,briefcaseOutline,cartOutline,refreshOutline,timeOutline,arrowUpOutline});


    this.route.queryParamMap.subscribe(params => {

      // FLIGHT INFORMATION

      this.airline =
        params.get('airline') || '';

      this.flightNumber =
        params.get('flightNumber') || '';

      this.departure =
        params.get('departure') || '';

      this.arrival =
        params.get('arrival') || '';

      this.duration =
        params.get('duration') || '';

      this.stops =
        params.get('stops') || 'Non-stop';


      // JOURNEY INFORMATION

      this.from =
        params.get('from') || '';

      this.to =
        params.get('to') || '';

      this.date =
        params.get('date') || '';


      // PASSENGER COUNT

      const passengerCount = Number(
        params.get('passengers') || 1
      );

      this.passengers =
        Number.isInteger(passengerCount)
          ? Math.min(
              6,
              Math.max(1, passengerCount)
            )
          : 1;


      // TRAVEL CLASS

      this.travelClass =
        params.get('travelClass') || 'Economy';


      // TICKET PRICE

      this.price = Number(
        params.get('price') || 0
      );


      // AVAILABLE SEATS

      this.seatsAvailable = Number(
        params.get('seatsAvailable') || 0
      );


      // RESET BOOKING

      this.selectedSeats = [];

      this.currentStep = 1;

      this.bookingConfirmed = false;

    });

  }


  // =========================================
  // INITIALIZE 3D AIRPLANE
  // =========================================

  ngAfterViewInit(): void {

    this.initialize3D();

  }


  ionViewDidEnter(): void {

    this.pageActive = true;

    if (!this.renderer) {

      this.initialize3D();

    }

    this.resizeCanvas();

    this.animate();

  }


  ionViewWillLeave(): void {

    this.pageActive = false;

    this.stopAnimation();

  }


  private initialize3D(): void {

    if (

      this.renderer ||

      this.isDestroyed ||

      !this.airplaneCanvas ||

      !this.airplaneViewer

    ) {

      return;

    }


    const canvas =
      this.airplaneCanvas.nativeElement;

    const container =
      this.airplaneViewer.nativeElement;


    try {

      // =====================================
      // SCENE
      // =====================================

      this.scene = new THREE.Scene();


      // =====================================
      // CAMERA
      // =====================================

      this.camera =
        new THREE.PerspectiveCamera(

          35,

          1,

          0.1,

          100

        );


      this.camera.position.set(

        5,

        2.5,

        7

      );


      // =====================================
      // RENDERER
      // =====================================

      this.renderer =
        new THREE.WebGLRenderer({

          canvas,

          alpha: true,

          antialias: true

        });


      this.renderer.setPixelRatio(

        Math.min(

          window.devicePixelRatio,

          2

        )

      );


      this.renderer.outputColorSpace =
        THREE.SRGBColorSpace;


      this.renderer.toneMapping =
        THREE.ACESFilmicToneMapping;


      this.renderer.toneMappingExposure =
        1.15;


      // =====================================
      // LIGHTING
      // =====================================

      const ambientLight =
        new THREE.AmbientLight(

          0xffffff,

          2.0

        );

      this.scene.add(ambientLight);


      const mainLight =
        new THREE.DirectionalLight(

          0xffffff,

          3.5

        );

      mainLight.position.set(

        5,

        8,

        6

      );

      this.scene.add(mainLight);


      const purpleLight =
        new THREE.DirectionalLight(

          0xb794ff,

          2.5

        );

      purpleLight.position.set(

        -5,

        2,

        -4

      );

      this.scene.add(purpleLight);


      const bottomLight =
        new THREE.DirectionalLight(

          0xffffff,

          1.5

        );

      bottomLight.position.set(

        0,

        -5,

        0

      );

      this.scene.add(bottomLight);


      // =====================================
      // ORBIT CONTROLS
      // =====================================

      this.controls =
        new OrbitControls(

          this.camera,

          canvas

        );


      this.controls.enableDamping = true;

      this.controls.dampingFactor = 0.08;

      this.controls.enablePan = false;

      this.controls.enableZoom = true;

      this.controls.enableRotate = true;

      this.controls.minDistance = 3;

      this.controls.maxDistance = 15;

      this.controls.minPolarAngle =
        Math.PI / 4;

      this.controls.maxPolarAngle =
        Math.PI / 1.7;

      this.controls.target.set(

        0,

        0,

        0

      );

      this.controls.update();

      this.controls.saveState();


      // =====================================
      // RESPONSIVE CANVAS
      // =====================================

      this.resizeObserver =
        new ResizeObserver(() => {

          this.resizeCanvas();

        });


      this.resizeObserver.observe(

        container

      );


      this.resizeCanvas();


      // =====================================
      // LOAD AIRPLANE
      // =====================================

      this.loadAirplane();


      // =====================================
      // START ANIMATION
      // =====================================

      if (this.pageActive) {

        this.animate();

      }


    } catch (error) {

      console.error(

        '3D initialization failed:',

        error

      );


      this.resizeObserver?.disconnect();

      this.resizeObserver = undefined;

      this.controls?.dispose();

      this.controls = undefined;

      this.renderer?.dispose();

      this.renderer = undefined;

      this.scene = undefined;

      this.camera = undefined;

      this.modelLoaded = false;

      this.modelError = true;

    }

  }


  // =========================================
  // LOAD AIRPLANE.GLB
  // =========================================

  private loadAirplane(): void {

    if (!this.scene || this.isDestroyed) {

      return;

    }


    const loader = new GLTFLoader();

    const request = ++this.modelRequest;


    this.modelLoaded = false;

    this.modelError = false;


    // Remove previous airplane

    if (this.airplane) {

      this.scene.remove(this.airplane);

      this.disposeObject(this.airplane);

      this.airplane = undefined;

    }


    // Load from public/assets/models

    loader.load(

      '/assets/models/airplane.glb',


      // =====================================
      // SUCCESS
      // =====================================

      (gltf) => {

        if (

          this.isDestroyed ||

          request !== this.modelRequest ||

          !this.scene

        ) {

          this.disposeObject(gltf.scene);

          return;

        }


        const model = gltf.scene;


        // Find original model dimensions

        const box =
          new THREE.Box3()
            .setFromObject(model);


        const center =
          box.getCenter(

            new THREE.Vector3()

          );


        const size =
          box.getSize(

            new THREE.Vector3()

          );


        const maxDimension = Math.max(

          size.x,

          size.y,

          size.z

        );


        // Check model size

        if (

          !Number.isFinite(maxDimension) ||

          maxDimension <= 0

        ) {

          this.disposeObject(model);

          this.modelError = true;

          return;

        }


        // =====================================
        // CENTER AND SCALE MODEL
        // =====================================

        const scale = 4 / maxDimension;


        model.position.sub(center);

        model.position.multiplyScalar(scale);

        model.scale.multiplyScalar(scale);


        // Parent group

        const airplaneGroup =
          new THREE.Group();


        airplaneGroup.add(model);


        // Initial airplane angle

        airplaneGroup.rotation.set(

          -0.05,

          -0.6,

          0

        );


        // Add to scene

        this.airplane = airplaneGroup;

        this.scene.add(airplaneGroup);


        // Update status

        this.modelLoaded = true;

        this.modelError = false;


        if (this.pageActive) {

          this.resizeCanvas();

          this.animate();

        }


        console.log(

          '3D airplane loaded successfully.'

        );

      },


      // =====================================
      // LOADING PROGRESS
      // =====================================

      undefined,


      // =====================================
      // ERROR
      // =====================================

      (error) => {

        if (

          this.isDestroyed ||

          request !== this.modelRequest

        ) {

          return;

        }


        console.error(

          'Unable to load airplane.glb:',

          error

        );


        this.modelLoaded = false;

        this.modelError = true;

      }

    );

  }


  // =========================================
  // RESPONSIVE CANVAS
  // =========================================

  private resizeCanvas(): void {

    if (

      !this.airplaneViewer ||

      !this.camera ||

      !this.renderer

    ) {

      return;

    }


    const container =
      this.airplaneViewer.nativeElement;


    const width = container.clientWidth;

    const height = container.clientHeight;


    if (width <= 0 || height <= 0) {

      return;

    }


    this.camera.aspect = width / height;

    this.camera.updateProjectionMatrix();


    this.renderer.setSize(

      width,

      height,

      false

    );

  }


  // =========================================
  // ANIMATION
  // =========================================

  private animate = (): void => {

    if (

      this.animationId !== undefined ||

      !this.pageActive ||

      !this.renderer ||

      !this.scene ||

      !this.camera

    ) {

      return;

    }


    const renderFrame = (): void => {

      if (

        !this.pageActive ||

        this.isDestroyed ||

        !this.renderer ||

        !this.scene ||

        !this.camera

      ) {

        this.animationId = undefined;

        return;

      }


      this.animationId =
        requestAnimationFrame(renderFrame);


      // Automatic airplane rotation

      if (

        this.airplane &&

        this.autoRotate

      ) {

        this.airplane.rotation.y += 0.004;

      }


      // Update controls

      this.controls?.update();


      // Render scene

      this.renderer.render(

        this.scene,

        this.camera

      );

    };


    renderFrame();

  };


  // =========================================
  // STOP ANIMATION
  // =========================================

  private stopAnimation(): void {

    if (this.animationId !== undefined) {

      cancelAnimationFrame(

        this.animationId

      );

      this.animationId = undefined;

    }

  }


  // =========================================
  // 3D AIRPLANE CONTROLS
  // =========================================

  toggleRotation(): void {

    this.autoRotate = !this.autoRotate;

  }


  resetAirplane(): void {

    this.controls?.reset();


    if (this.airplane) {

      this.airplane.rotation.set(

        -0.05,

        -0.6,

        0

      );

    }


    this.autoRotate = true;

  }


  retryAirplane(): void {

    if (this.isDestroyed) {

      return;

    }


    this.modelError = false;


    if (!this.renderer) {

      this.initialize3D();

      return;

    }


    if (!this.airplane) {

      this.loadAirplane();

    }

  }


  // =========================================
  // DISPOSE 3D MODEL
  // =========================================

  private disposeObject(

    object: THREE.Object3D

  ): void {

    object.traverse(child => {

      if (!(child instanceof THREE.Mesh)) {

        return;

      }


      child.geometry.dispose();


      const materials =
        Array.isArray(child.material)

          ? child.material

          : [child.material];


      materials.forEach(material => {

        Object.values(material)
          .forEach(value => {

            if (

              value instanceof THREE.Texture

            ) {

              value.dispose();

            }

          });


        material.dispose();

      });

    });

  }


  // =========================================
  // CLEAN UP MEMORY
  // =========================================

  ngOnDestroy(): void {

    this.isDestroyed = true;

    this.pageActive = false;

    this.modelRequest++;


    this.stopAnimation();


    this.resizeObserver?.disconnect();


    this.controls?.dispose();


    if (this.airplane) {

      this.disposeObject(this.airplane);

      this.scene?.remove(this.airplane);

    }


    this.renderer?.dispose();

  }


  // =========================================
  // TOTAL PRICE
  // =========================================

  get totalPrice(): number {

    return this.price * this.passengers;

  }


  // =========================================
  // PASSENGER VALIDATION
  // =========================================

  validatePassenger(): boolean {

    // Passenger name

    if (!this.passengerName.trim()) {

      void this.showAlert(

        'Please enter passenger name.'

      );

      return false;

    }


    // Passenger age

    if (

      this.age === null ||

      !Number.isInteger(this.age) ||

      this.age < 1 ||

      this.age > 120

    ) {

      void this.showAlert(

        'Please enter a valid age between 1 and 120.'

      );

      return false;

    }


    // Passenger gender

    if (

      this.gender !== 'Male' &&

      this.gender !== 'Female' &&

      this.gender !== 'Other'

    ) {

      void this.showAlert(

        'Please select passenger gender.'

      );

      return false;

    }


    // Email validation

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


    if (

      !emailPattern.test(

        this.email.trim()

      )

    ) {

      void this.showAlert(

        'Please enter a valid email address.'

      );

      return false;

    }


    // Phone validation

    const phonePattern = /^\d{10}$/;


    if (

      !phonePattern.test(

        this.phone.trim()

      )

    ) {

      void this.showAlert(

        'Please enter a valid 10-digit phone number.'

      );

      return false;

    }


    return true;

  }


  // =========================================
  // FLIGHT DETAILS VALIDATION
  // =========================================

  private validateFlightDetails(): boolean {

    if (

      !this.airline.trim() ||

      !this.flightNumber.trim() ||

      !this.from.trim() ||

      !this.to.trim() ||

      !this.date ||

      !this.departure ||

      !this.arrival ||

      !this.duration ||

      !Number.isFinite(this.price) ||

      this.price <= 0

    ) {

      void this.showAlert(

        'Flight details are missing or invalid. Please return to the dashboard and search again.'

      );

      return false;

    }


    return true;

  }


  // =========================================
  // STEP 1: CONTINUE TO SEATS
  // =========================================

  continueToSeats(): void {

    if (

      this.isSaving ||

      this.bookingConfirmed

    ) {

      return;

    }


    // Validate passenger

    if (!this.validatePassenger()) {

      return;

    }


    // Validate flight

    if (!this.validateFlightDetails()) {

      return;

    }


    // Calculate available grid seats

    const availableGridSeats =

      this.seatRows.length *

      this.seatColumns.length -

      this.bookedSeats.length;


    if (

      this.passengers > availableGridSeats

    ) {

      void this.showAlert(

        'Not enough seats are available.'

      );

      return;

    }


    // Check available flight seats

    if (

      this.seatsAvailable > 0 &&

      this.passengers > this.seatsAvailable

    ) {

      void this.showAlert(

        'Not enough flight seats are available.'

      );

      return;

    }


    this.currentStep = 2;

  }


  // =========================================
  // CHECK BOOKED SEAT
  // =========================================

  isSeatBooked(seat: string): boolean {

    return this.bookedSeats.includes(seat);

  }


  // =========================================
  // CHECK SELECTED SEAT
  // =========================================

  isSeatSelected(seat: string): boolean {

    return this.selectedSeats.includes(seat);

  }


  // =========================================
  // GET SEAT STATUS
  // =========================================

  getSeatStatus(

    seat: string

  ): 'booked' | 'selected' | 'available' {

    if (this.isSeatBooked(seat)) {

      return 'booked';

    }


    if (this.isSeatSelected(seat)) {

      return 'selected';

    }


    return 'available';

  }


  // =========================================
  // SELECT / DESELECT SEAT
  // =========================================

  toggleSeat(seat: string): void {

    // Prevent selection during saving

    if (

      this.isSaving ||

      this.bookingConfirmed ||

      this.isSeatBooked(seat)

    ) {

      return;

    }


    // Deselect existing seat

    if (this.isSeatSelected(seat)) {

      this.selectedSeats =

        this.selectedSeats.filter(

          selected => selected !== seat

        );

      return;

    }


    // Maximum seat selection

    if (

      this.selectedSeats.length >=

      this.passengers

    ) {

      void this.showAlert(

        `You can select only ${this.passengers} seat(s).`

      );

      return;

    }


    // Add selected seat

    this.selectedSeats = [

      ...this.selectedSeats,

      seat

    ];

  }


  // =========================================
  // STEP 2: CONTINUE TO REVIEW
  // =========================================

  continueToReview(): void {

    if (

      this.isSaving ||

      this.bookingConfirmed

    ) {

      return;

    }


    if (

      this.selectedSeats.length !==

      this.passengers

    ) {

      void this.showAlert(

        `Please select ${this.passengers} seat(s).`

      );

      return;

    }


    this.currentStep = 3;

  }


  // =========================================
  // BACK TO PASSENGER
  // =========================================

  backToPassenger(): void {

    if (!this.isSaving) {

      this.currentStep = 1;

    }

  }


  // =========================================
  // BACK TO SEATS
  // =========================================

  backToSeats(): void {

    if (!this.isSaving) {

      this.currentStep = 2;

    }

  }


  // =========================================
  // NEXT STEP
  // Compatible with existing flight HTML
  // =========================================

  nextStep(): void {

    if (this.currentStep === 1) {

      this.continueToSeats();

      return;

    }


    if (this.currentStep === 2) {

      this.continueToReview();

    }

  }


  // =========================================
  // PREVIOUS STEP
  // Compatible with existing flight HTML
  // =========================================

  previousStep(): void {

    if (

      this.isSaving ||

      this.bookingConfirmed

    ) {

      return;

    }


    if (this.currentStep === 3) {

      this.backToSeats();

      return;

    }


    if (this.currentStep === 2) {

      this.backToPassenger();

    }

  }


  // =========================================
  // STEP 3: CONFIRM AND ADD TO CART
  // =========================================

  confirmBooking(): void {

    // Prevent duplicate requests

    if (

      this.currentStep !== 3 ||

      this.isSaving ||

      this.bookingConfirmed

    ) {

      return;

    }


    // Validate flight details again

    if (!this.validateFlightDetails()) {

      this.currentStep = 1;

      return;

    }


    // Validate passenger again

    if (!this.validatePassenger()) {

      this.currentStep = 1;

      return;

    }


    // Validate selected seats

    if (

      this.selectedSeats.length !==

      this.passengers

    ) {

      this.currentStep = 2;


      void this.showAlert(

        `Please select ${this.passengers} seat(s).`

      );

      return;

    }


    // Validate passenger gender

    const gender = this.gender;


    if (

      gender !== 'Male' &&

      gender !== 'Female' &&

      gender !== 'Other'

    ) {

      this.currentStep = 1;

      return;

    }


    // =====================================
    // PREPARE DJANGO BOOKING DATA
    // =====================================

    const bookingData: BookingData = {

      transport_type: 'flight',

      transport_name:
        this.airline.trim(),

      transport_number:
        this.flightNumber.trim(),

      from_city:
        this.from.trim(),

      to_city:
        this.to.trim(),

      journey_date:
        this.date,

      departure:
        this.departure,

      arrival:
        this.arrival,

      duration:
        this.duration,

      travel_class:
        this.travelClass,

      passenger_name:
        this.passengerName.trim(),

      age:
        this.age!,

      gender,

      email:
        this.email.trim(),

      phone:
        this.phone.trim(),

      passengers:
        this.passengers,

      selected_seats: [

        ...this.selectedSeats

      ],

      price:
        this.price

    };


    // =====================================
    // START LOADING
    // =====================================

    this.isSaving = true;


    // =====================================
    // SAVE BOOKING TO DJANGO
    // =====================================

    this.apiService
      .saveBooking(bookingData)
      .subscribe({

        // =================================
        // SUCCESS RESPONSE
        // =================================

        next: (response) => {

          console.log(

            'Flight booking saved successfully:',

            response

          );


          this.isSaving = false;

          this.bookingConfirmed = true;


          // Open cart after successful save

          void this.router.navigate([

            '/cart'

          ]);

        },


        // =================================
        // ERROR RESPONSE
        // =================================

        error: (error: unknown) => {

          this.isSaving = false;


          console.error(

            'Flight booking failed:',

            error

          );


          // Read Django validation errors

          const details =

            typeof error === 'object' &&

            error !== null &&

            'error' in error

              ? error.error

              : null;


          if (

            details &&

            typeof details === 'object'

          ) {

            const messages =

              Object.entries(details)

                .map(([field, value]) => {

                  const message =

                    Array.isArray(value)

                      ? value.join(', ')

                      : String(value);


                  return `${field}: ${message}`;

                })

                .join('\n');


            void this.showAlert(

              messages ||

              'Unable to save your flight booking.'

            );

            return;

          }


          // Django server connection error

          void this.showAlert(

            'Unable to save your flight booking. Please check whether Django is running.'

          );

        }

      });

  }


  // =========================================
  // SHOW ALERT
  // =========================================

  async showAlert(

    message: string

  ): Promise<void> {

    const alert =

      await this.alertController.create({

        header: 'BookMyTicket',

        message,

        buttons: ['OK']

      });


    await alert.present();

  }

}