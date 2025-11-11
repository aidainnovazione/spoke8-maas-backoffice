import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

export interface ChartData {
  labels: string[];
  data: number[];
}

@Injectable({
  providedIn: 'root',
})
export class ChartDataService {
  getChartData(): Observable<ChartData> {
    const mockData: ChartData = {
      labels: [
        '00:00-08:00',
        '08:00-10:00',
        '10:00-12:00',
        '12:00-14:00',
        '14:00-16:00',
        '16:00-18:00',
        '18:00-20:00',
        '20:00-22:00',
      ],
      data: [15, 45, 30, 25, 10, 35, 50, 20],
    };

    // Simula una chiamata API con delay di 1 secondo
    return of(mockData).pipe(delay(1000));
  }
}
