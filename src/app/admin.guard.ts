import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';

import { ApiService } from './services/api';


export const adminGuard: CanActivateFn = () => {

  const apiService = inject(ApiService);

  const router = inject(Router);


  // STEP 1: Check login

  if (!apiService.isLoggedIn()) {

    return router.createUrlTree(['/home']);

  }


  // STEP 2: Check admin permission

  if (!apiService.isAdmin()) {

    return router.createUrlTree(['/dashboard']);

  }


  // STEP 3: Allow admin

  return true;

};