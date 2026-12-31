
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private apiUrl = 'http://127.0.0.1:8000/api/';
  private http = inject(HttpClient);

  register(data: any): Observable<any> {
    return this.http.post(
      this.apiUrl + 'register/',
      data
    );
  }
}
