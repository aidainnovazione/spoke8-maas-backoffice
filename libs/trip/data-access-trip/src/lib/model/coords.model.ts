// Represents the raw JSON response from Nominatim API for a location search or reverse geocoding
export interface NominatimJson {
  lat: string;
  lon: string;
  display_name: string;
  [key: string]: any;
}

// Represents simplified and typed coordinates used internally in the app
export interface Coords {
  place_id: string;
  lat: number;
  lon: number;
  displayName: string;
}

export interface SimpleCoords {
  lat: number;
  lon: number;
}
