import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Itinerary, OTP_BUILDER_PATH_PREFIX } from '@proto';
import { catchError, EMPTY, map, Observable } from 'rxjs';
import { SearchTripRequestModel } from '../model';

const OTP_URL = 'https://maps.dev.aida-labs.it/otp/gtfs/v1';

@Injectable({ providedIn: 'root' })
export class OpenTripPlannerService {
  private readonly http = inject(HttpClient);

  public fetchPlanItineraries(
    request: SearchTripRequestModel,
    instanceName: string
  ): Observable<Itinerary[]> {
    const { start, destination, date, time, transportModes } = request;
    const transportModesStr = transportModes
      .map((m) => `{mode: ${m}}`)
      .join(', ');

    const query = {
      query: `
        query getPlanItineraries {
          plan(
            from: { lat: ${start.lat}, lon: ${start.lon} }
            to: { lat: ${destination.lat}, lon: ${destination.lon} }
            numItineraries: 9
            date: "${date.toUTC().toFormat('yyyy-MM-dd')}"
            time: "${time.toUTC().toFormat('HH:mm')}"
            ${
              transportModes.length > 0
                ? 'transportModes: [' + transportModesStr + ']'
                : ''
            }
          ) {
            itineraries {
              start
              end
              duration
              numberOfTransfers
              legs {
                duration
                distance
                mode
                from { lat lon }
                to { lat lon }
                start { scheduledTime }
                end { scheduledTime }
                route { gtfsId longName shortName color }
                legGeometry { points length }
                intermediateStops { name lat lon }
                steps { streetName distance lat lon }
              }
            }
          }
        }
      `,
    };

    const url =
      instanceName === ''
        ? OTP_URL
        : `/${OTP_BUILDER_PATH_PREFIX}/instance/${instanceName}/otp/gtfs/v1`;

    return this.http
      .post<{ data: { plan: { itineraries: Itinerary[] } } }>(url, query, {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(
        catchError((error) => {
          return EMPTY;
        }),
        map((response) => response.data.plan.itineraries as Itinerary[])
      );
  }
}
