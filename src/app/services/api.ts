import {
  HttpClient,
  HttpHeaders,
  type HttpErrorResponse,
} from '@angular/common/http';
import {
  inject,
  Injectable,
} from '@angular/core';
import {
  catchError,
  tap,
  type Observable,
  throwError,
} from 'rxjs';

import { environment } from '../../environments/environment';


// =====================================
// COMMON TYPES
// =====================================

export type TransportType =
  | 'flight'
  | 'bus'
  | 'train';


export type BookingStatus =
  | 'cart'
  | 'confirmed'
  | 'cancelled'
  | 'expired';


export type PassengerGender =
  | 'Male'
  | 'Female'
  | 'Other';


// =====================================
// USER INTERFACES
// =====================================

export interface RegisterData {

  name: string;

  email: string;

  phone: string;

  password: string;

}


export interface RegisterResponse {

  message: string;

  status: string;

}


export interface LoginData {

  email: string;

  password: string;

}


export interface UserProfile {

  id: number;

  name: string;

  email: string;

  phone: string;

  is_admin: boolean;

}


export interface LoginResponse {

  message: string;

  token: string;

  user: UserProfile;

}


export interface MessageResponse {

  message: string;

}


// =====================================
// BOOKING INTERFACES
// =====================================

export interface BookingData {

  transport_type: TransportType;

  transport_name: string;

  transport_number: string;

  from_city: string;

  to_city: string;

  journey_date: string;

  departure: string;

  arrival: string;

  duration: string;

  travel_class: string;

  passenger_name: string;

  age: number;

  gender: PassengerGender;

  email: string;

  phone: string;

  passengers: number;

  selected_seats: string[];

  price: number;

}


export interface BookingResponse
  extends Omit<BookingData, 'price'> {

  id: number;

  price: string | number;

  total_price: string | number;

  status: BookingStatus;

  created_at: string;

  expires_at: string;

}


// =====================================
// ADMIN INTERFACES
// =====================================

export interface AdminStats {

  total_users: number;

  total_bookings: number;

  total_passengers: number;

  confirmed_bookings: number;

  pending_bookings: number;

  cancelled_bookings: number;

  expired_bookings: number;

  flight_bookings: number;

  bus_bookings: number;

  train_bookings: number;

  total_revenue: string | number;

}


export interface AdminUser {

  id: number;

  name: string;

  email: string;

  phone: string;

}


export interface AdminDashboardResponse {

  stats: AdminStats;

  recent_users: AdminUser[];

  recent_bookings: BookingResponse[];

}


// =====================================
// API SERVICE
// =====================================

@Injectable({
  providedIn: 'root',
})

export class ApiService {

  private readonly apiUrl =
    environment.apiUrl;

  private readonly http =
    inject(HttpClient);


  // =====================================
  // 1. SAVE LOGIN TOKEN
  // =====================================

  saveToken(token: string): void {

    localStorage.setItem(
      'bookMyTicketToken',
      token
    );

  }


  // =====================================
  // 2. GET LOGIN TOKEN
  // =====================================

  getToken(): string | null {

    return localStorage.getItem(
      'bookMyTicketToken'
    );

  }


  // =====================================
  // 3. SAVE LOGGED-IN USER
  // =====================================

  saveUser(user: UserProfile): void {

    localStorage.setItem(
      'bookMyTicketUser',
      JSON.stringify(user)
    );

  }


  // =====================================
  // 4. GET LOGGED-IN USER
  // =====================================

  getUser(): UserProfile | null {

    const user = localStorage.getItem(
      'bookMyTicketUser'
    );

    if (!user) {

      return null;

    }

    try {

      return JSON.parse(user) as UserProfile;

    } catch {

      localStorage.removeItem(
        'bookMyTicketUser'
      );

      return null;

    }

  }


  // =====================================
  // 5. CHECK LOGIN STATUS
  // =====================================

  isLoggedIn(): boolean {

    return !!this.getToken();

  }


  // =====================================
  // 6. CHECK ADMIN STATUS
  // =====================================

  isAdmin(): boolean {

    return this.isLoggedIn()
      && this.getUser()?.is_admin === true;

  }


  // =====================================
  // 7. REMOVE TOKEN AND USER
  // =====================================

  clearToken(): void {

    localStorage.removeItem(
      'bookMyTicketToken'
    );

    localStorage.removeItem(
      'bookMyTicketUser'
    );

  }


  // =====================================
  // 8. AUTHORIZATION HEADERS
  // =====================================

  private getAuthOptions(): {

    headers: HttpHeaders;

  } {

    const token = this.getToken();

    return {

      headers: new HttpHeaders({

        Authorization: token
          ? `Token ${token}`
          : '',

      }),

    };

  }


  // =====================================
  // 9. REGISTER
  // =====================================

  register(

    data: RegisterData

  ): Observable<RegisterResponse> {

    return this.http

      .post<RegisterResponse>(

        `${this.apiUrl}register/`,

        data

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 10. LOGIN
  // ADMIN + NORMAL USER
  // =====================================

  login(

    data: LoginData

  ): Observable<LoginResponse> {

    return this.http

      .post<LoginResponse>(

        `${this.apiUrl}login/`,

        data

      )

      .pipe(

        tap((response) => {

          this.saveToken(

            response.token

          );

          this.saveUser(

            response.user

          );

        }),

        catchError(this.handleError)

      );

  }


  // =====================================
  // 11. LOGOUT
  // =====================================

  logout(): Observable<MessageResponse> {

    return this.http

      .post<MessageResponse>(

        `${this.apiUrl}logout/`,

        {},

        this.getAuthOptions()

      )

      .pipe(

        tap(() => {

          this.clearToken();

        }),

        catchError(this.handleError)

      );

  }


  // =====================================
  // 12. GET USER PROFILE
  // =====================================

  getProfile(): Observable<UserProfile> {

    return this.http

      .get<UserProfile>(

        `${this.apiUrl}profile/`,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 13. SAVE BOOKING
  // FLIGHT / BUS / TRAIN
  // =====================================

  saveBooking(

    data: BookingData

  ): Observable<BookingResponse> {

    return this.http

      .post<BookingResponse>(

        `${this.apiUrl}bookings/`,

        data,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 14. GET CART
  // =====================================

  getCart(): Observable<BookingResponse[]> {

    return this.http

      .get<BookingResponse[]>(

        `${this.apiUrl}cart/`,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 15. GET INDIVIDUAL BOOKING
  // =====================================

  getBooking(

    id: number

  ): Observable<BookingResponse> {

    return this.http

      .get<BookingResponse>(

        `${this.apiUrl}bookings/${id}/`,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 16. REMOVE BOOKING FROM CART
  // =====================================

  removeBooking(

    id: number

  ): Observable<BookingResponse> {

    return this.http

      .patch<BookingResponse>(

        `${this.apiUrl}bookings/${id}/remove/`,

        {},

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 17. CONFIRM BOOKING
  // =====================================

  confirmBooking(

    id: number

  ): Observable<BookingResponse> {

    return this.http

      .patch<BookingResponse>(

        `${this.apiUrl}bookings/${id}/confirm/`,

        {},

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 18. CANCEL BOOKING
  // =====================================

  cancelBooking(

    id: number

  ): Observable<BookingResponse> {

    return this.http

      .patch<BookingResponse>(

        `${this.apiUrl}bookings/${id}/cancel/`,

        {},

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 19. GET MY BOOKINGS
  // =====================================

  getMyBookings():

    Observable<BookingResponse[]> {

    return this.http

      .get<BookingResponse[]>(

        `${this.apiUrl}my-bookings/`,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 20. GET ADMIN DASHBOARD
  // =====================================

  getAdminDashboard():

    Observable<AdminDashboardResponse> {

    return this.http

      .get<AdminDashboardResponse>(

        `${this.apiUrl}admin/dashboard/`,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 21. GET ALL ADMIN BOOKINGS
  // =====================================

  getAdminBookings():

    Observable<BookingResponse[]> {

    return this.http

      .get<BookingResponse[]>(

        `${this.apiUrl}admin/bookings/`,

        this.getAuthOptions()

      )

      .pipe(

        catchError(this.handleError)

      );

  }


  // =====================================
  // 22. ERROR HANDLING
  // =====================================

  private handleError(

    error: HttpErrorResponse

  ): Observable<never> {

    console.error(

      'Django API Error:',

      error

    );

    return throwError(() => error);

  }

}