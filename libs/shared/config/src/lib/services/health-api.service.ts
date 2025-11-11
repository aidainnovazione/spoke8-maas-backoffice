import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HealthResponse } from '../models';

@Injectable({
  providedIn: 'root',
})
export class HealthApiService {
  private readonly httpClient = inject(HttpClient);

  public getHealth(): Observable<HealthResponse> {
    return this.httpClient.get<HealthResponse>('/api/health');
  }
}
