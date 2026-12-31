
import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import {
  RouteReuseStrategy,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
  PreloadAllModules,
} from '@angular/router';
import {
  IonicRouteStrategy,
  provideIonicAngular
} from '@ionic/angular';

import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';

bootstrapApplication(AppComponent, {
  providers: [

    // Ionic Route Strategy
    {
      provide: RouteReuseStrategy,
      useClass: IonicRouteStrategy
    },

    // Ionic Configuration
    provideIonicAngular(),

    // Angular Router Configuration
    provideRouter(
      routes,
      withPreloading(PreloadAllModules),
      withComponentInputBinding()
    ),

    // HTTP Client for Django API Connection
    provideHttpClient(),

  ],
});
