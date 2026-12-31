import type { Routes } from '@angular/router';

import { adminGuard } from './admin.guard';

export const routes: Routes = [

  // HOME PAGE
  {
    path: 'home',
    loadComponent: () =>
      import('./home/home.page').then((m) => m.HomePage),
  },

  // REGISTER PAGE
  {
    path: 'register',
    loadComponent: () =>
      import('./register/register.page').then((m) => m.RegisterPage),
  },

  // DASHBOARD PAGE
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard.page').then((m) => m.DashboardPage),
  },

  // FLIGHT PAGE
  {
    path: 'flight',
    loadComponent: () =>
      import('./flight/flight.page').then((m) => m.FlightPage),
  },

  // BUS PAGE
  {
    path: 'bus',
    loadComponent: () =>
      import('./bus/bus.page').then((m) => m.BusPage),
  },

  // TRAIN PAGE
  {
    path: 'train',
    loadComponent: () =>
      import('./train/train.page').then((m) => m.TrainPage),
  },

  // SEARCH RESULTS PAGE
  {
    path: 'search-results',
    loadComponent: () =>
      import('./results/results.page').then((m) => m.SearchResultsPage),
  },

  // FLIGHT BOOKING PAGE
  {
    path: 'flightbooking',
    loadComponent: () =>
      import('./flightbooking/flightbooking.page').then((m) => m.FlightbookingPage),
  },

  // BUS BOOKING PAGE
  {
    path: 'busbooking',
    loadComponent: () =>
      import('./busbooking/busbooking.page').then((m) => m.BusbookingPage),
  },

  // TRAIN BOOKING PAGE
  {
    path: 'trainbooking',
    loadComponent: () =>
      import('./trainbooking/trainbooking.page').then((m) => m.TrainbookingPage),
  },

  // CART PAGE
  {
    path: 'cart',
    loadComponent: () =>
      import('./cart/cart.page').then((m) => m.CartPage),
  },

  // MY BOOKINGS PAGE
  {
    path: 'my-bookings',
    loadComponent: () =>
      import('./my-bookings/my-bookings.page').then((m) => m.MyBookingsPage),
  },

  // PROFILE PAGE
  {
    path: 'profile',
    loadComponent: () =>
      import('./profile/profile.page').then((m) => m.ProfilePage),
  },

  // ======================================
  // ADMIN DASHBOARD PAGE
  // ======================================
  
  {
    path: 'admin',

    canActivate: [adminGuard],

    loadComponent: () =>
      import('./admin/admin.page')
        .then((m) => m.AdminPage),
  },

  // DEFAULT PAGE
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },

  // WILDCARD - ALWAYS LAST
  {
    path: '**',
    redirectTo: 'home',
  },
];