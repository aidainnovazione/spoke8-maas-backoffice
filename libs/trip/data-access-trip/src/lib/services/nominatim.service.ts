import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { EMPTY, Observable, throwError } from 'rxjs';
import { catchError, map, take } from 'rxjs/operators';
import {
  convertNominatimResponseToPlace,
  NominatimResponse,
  Place,
} from '../model/nominatim.model';

@Injectable({
  providedIn: 'root',
})
export class NominatimService {
  public readonly apiUrl = 'https://nominatim.openstreetmap.org/';

  constructor(private http: HttpClient) {}

  // Gets coordinates info from latitude and longitude using reverse geocoding
  public reverseCoords(latitude: number, longitude: number): Observable<Place> {
    const url = `${this.apiUrl}reverse?lat=${latitude}&lon=${longitude}&format=json`;

    return this.http.get<NominatimResponse>(url).pipe(
      map(convertNominatimResponseToPlace),
      catchError((error) => {
        console.error('Nominatim reverseCoords error:', error);
        return throwError(
          () => new Error('Failed to fetch address from Nominatim')
        );
      })
    );
  }

  // Searches for locations by a text query and returns matching coordinates
  public search(query: string): Observable<Place[]> {
    if (!query) {
      return EMPTY;
    }
    const url = `${this.apiUrl}search?q=${query}&format=json`;

    return this.http.get<NominatimResponse[]>(url).pipe(
      take(1),
      map((data) => data.map(convertNominatimResponseToPlace)),
      catchError((error) => {
        console.error('Nominatim search error:', error);
        return throwError(
          () => new Error('Failed to fetch address from Nominatim')
        );
      })
    );
  }
}
