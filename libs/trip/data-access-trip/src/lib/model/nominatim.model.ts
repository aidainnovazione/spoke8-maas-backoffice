// Represents the raw JSON response from Nominatim API for a location search or reverse geocoding
export interface NominatimResponse {
  lat: string;
  lon: string;
  display_name: string;
  [key: string]: any;
}

// Represents simplified and typed coordinates used internally in the app
export interface Place {
  place_id: string;
  lat: number;
  lon: number;
  displayName: string;
}

// Maps the raw Nominatim JSON response to a Coords object
export const convertNominatimResponseToPlace = (
  json: NominatimResponse,
): Place => {
  return {
    place_id: json['place_id'],
    lat: parseFloat(json.lat),
    lon: parseFloat(json.lon),
    displayName: json.display_name,
  };
};
