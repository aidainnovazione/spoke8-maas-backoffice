import { AuthConfig } from 'angular-oauth2-oidc';
// import { StyleSpecification } from 'maplibre-gl';

export interface IInitialState {
  lng: number;
  lat: number;
  zoom: number;
}

// enum BASELAYER {
//   Osm = 'osm',
// }

/*
1. empty base Layer => name = ""
2. osm base layer => name = "osm"
3. local geoserver => styleUrl = ""
*/
// export interface IMapLayer {
//   name?: string | BASELAYER;
//   styleUrl: string | StyleSpecification;
// }

export interface IMapConfig {
  initialState: IInitialState;
  // baseLayer: IMapLayer;
}
export interface IStorageConfig {
  type: string;
  protocol: string;
  host: string;
  port: string;
  bucket: string;
  pathPrefix: string;
}
export interface IUiSettingsConfig {
  url?: string;
  favicon?: string;
  [key: string]: any;
}
export interface IConfiguration {
  production: boolean;
  useHash: boolean;
  authConfig: AuthConfig;
  enableOauth: boolean;
  mapConfig: IMapConfig;
  hostname: string;
  features?: string[];
  theme?: {
    name?: string;
  };
  title?: string;
  storage?: IStorageConfig;
  usernameClaim?: string;
  emailClaim?: string;
  uiSettings?: IUiSettingsConfig;
}
