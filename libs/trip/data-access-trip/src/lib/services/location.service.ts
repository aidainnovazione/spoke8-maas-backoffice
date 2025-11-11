import { inject, Injectable } from '@angular/core';
import { Coords } from '@trip/data-access';
import { catchError, Observable, switchMap, throwError } from 'rxjs';
import { NominatimService } from './nominatim.service';

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  private readonly nominatimService = inject(NominatimService);

  /**
   * Returns an Observable that emits the current position coords.
   */
  public getBrowserPosition(): Observable<GeolocationPosition> {
    if (!navigator.geolocation) {
      return throwError(() => new Error('Geolocation not supported'));
    }
    return new Observable<GeolocationPosition>((subscriber) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          subscriber.next(pos);
          subscriber.complete();
        },
        (err) => subscriber.error(err)
      );
    });
  }

  /**
   * Gets the user’s current address by:
   * 1) fetching browser geolocation
   * 2) reverse-geocoding via Nominatim
   */
  public getCurrentAddress(): Observable<Coords> {
    return this.getBrowserPosition().pipe(
      switchMap((pos) =>
        this.nominatimService.reverseCoords(
          pos.coords.latitude,
          pos.coords.longitude
        )
      ),
      catchError((err) => {
        console.error('LocationService.getCurrentAddress error', err);
        return throwError(() => err);
      })
    );
  }
}
