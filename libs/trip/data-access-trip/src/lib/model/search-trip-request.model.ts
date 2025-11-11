import { DateTime } from 'luxon';
import { Place } from './nominatim.model';

export interface SearchTripRequestModel {
  start: Place;
  destination: Place;
  date: DateTime;
  time: DateTime;
  transportModes: string[];
}
