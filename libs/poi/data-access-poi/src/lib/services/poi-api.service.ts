import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  Poi,
  POI_PATH_PREFIX,
  PoiService,
  PoiUploadFileRequest,
  PoiUploadFileResponse,
  File as ProtoFile,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import {
  catchError,
  from,
  map,
  Observable,
  switchMap,
  take,
  throwError,
} from 'rxjs';

export interface BoundingBox {
  north: number; // maxLat
  south: number; // minLat
  east: number; // maxLon
  west: number; // minLon
}

export interface GeoJsonResponse {
  type: 'geojson';
  data: {
    type: 'FeatureCollection';
    features: Array<{
      type: 'Feature';
      geometry: {
        type: 'Point';
        coordinates: [number, number];
      };
      properties: {
        name: string;
        [key: string]: any;
      };
    }>;
  };
}

@Injectable({
  providedIn: 'root',
})
export class PoiApiService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private toastr = inject(ToastrService);
  private translate = inject(TranslateService);

  // List POIs by fetching from API
  listPois(): Observable<Poi[]> {
    const initReq = this.authInterceptor.interceptor(POI_PATH_PREFIX);
    return from(PoiService.ListPois({ limit: 1000 }, initReq)).pipe(
      map((response) => {
        return (response?.pois || []).map((poi) => ({
          id: poi.id,
          name: poi.name,
          latitude: poi.latitude,
          longitude: poi.longitude,
        }));
      }),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('poi.toastr.load_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  // Create a new POI
  createPoi(poi: Poi): Observable<Poi> {
    const initReq = this.authInterceptor.interceptor(POI_PATH_PREFIX);
    return from(
      PoiService.CreatePoi(
        {
          name: poi.name,
          description: poi.description,
          latitude: poi.latitude,
          longitude: poi.longitude,
        },
        initReq
      )
    ).pipe(
      map((response) => {
        this.toastr.success(
          this.translate.instant('poi.toastr.create_success'),
          this.translate.instant('common.success')
        );
        return {
          id: response.poi?.id,
          name: response.poi?.name,
          latitude: response.poi?.latitude,
          longitude: response.poi?.longitude,
          description: response.poi?.description,
        };
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('poi.toastr.create_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }

  // Convert POIs to GeoJSON format for mapping
  geoJsonPois(): Observable<GeoJsonResponse> {
    return this.listPois().pipe(
      map((pois) => ({
        type: 'geojson' as const,
        data: {
          type: 'FeatureCollection' as const,
          features: pois.map((poi) => ({
            type: 'Feature' as const,
            geometry: {
              type: 'Point' as const,
              coordinates: [poi.longitude, poi.latitude] as [number, number],
            },
            properties: {
              name: poi.name || '',
              category: 'default',
              description: poi.name,
            },
          })),
        },
      }))
    );
  }

  // Fetch POIs filtered by geographic bounds as GeoJSON
  geoJsonPoisByBounds(bounds: BoundingBox): Observable<GeoJsonResponse> {
    const initReq = this.authInterceptor.interceptor(POI_PATH_PREFIX);
    return from(
      PoiService.ListPoisGeoJSONByBBox(
        {
          min_lat: bounds.south,
          max_lat: bounds.north,
          min_lon: bounds.west,
          max_lon: bounds.east,
        } as any, // Cast per parametri snake_case
        initReq
      )
    ).pipe(
      map((response) => {
        if (response.geojson) {
          try {
            let jsonString;

            // Gestione basata sul tipo reale
            if (typeof response.geojson === 'string') {
              // Il backend restituisce una stringa Base64
              jsonString = atob(response.geojson);
            } else if (response.geojson instanceof Uint8Array) {
              // Decodifica Uint8Array
              const decoder = new TextDecoder('utf-8');
              jsonString = decoder.decode(response.geojson);
            } else {
              throw new Error(
                `Unsupported geojson type: ${typeof response.geojson}`
              );
            }

            const geoJsonData = JSON.parse(jsonString);

            // Normalizza features: null in array vuoto per compatibilità
            if (geoJsonData.features === null) {
              geoJsonData.features = [];
            }

            return {
              type: 'geojson' as const,
              data: geoJsonData,
            };
          } catch (error) {
            console.error('Error parsing GeoJSON from backend:', error);
            this.toastr.error(
              this.translate.instant('poi.toastr.geojson_parse_error'),
              this.translate.instant('common.error.error')
            );
            return {
              type: 'geojson' as const,
              data: {
                type: 'FeatureCollection' as const,
                features: [],
              },
            };
          }
        }

        // Return empty FeatureCollection if no data
        return {
          type: 'geojson' as const,
          data: {
            type: 'FeatureCollection' as const,
            features: [],
          },
        };
      }),
      catchError((error) => {
        this.toastr.error(
          this.translate.instant('poi.geojson_parse_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => error);
      })
    );
  }

  // Upload a file related to POIs
  uploadFile(file: File): Observable<PoiUploadFileResponse> {
    const initReq = this.authInterceptor.interceptor(POI_PATH_PREFIX);
    return from(file.arrayBuffer()).pipe(
      take(1),
      map((arrayBuf: ArrayBuffer) => {
        return {
          file: {
            filename: file.name,
            content_type: file.type,
            content: new Uint8Array(arrayBuf),
          } as ProtoFile,
        } as PoiUploadFileRequest;
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('poi.toastr.file_read_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      }),
      switchMap((request: PoiUploadFileRequest) =>
        from(PoiService.UploadFile(request, initReq))
      ),
      map((response) => {
        this.toastr.success(
          this.translate.instant('poi.toastr.file_upload_success'),
          this.translate.instant('common.success')
        );
        return response;
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('poi.toastr.file_upload_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }

  // Update an existing POI by its ID
  updatePoi(poi: Poi): Observable<Poi> {
    const initReq = this.authInterceptor.interceptor(POI_PATH_PREFIX);
    if (!poi.id) {
      this.toastr.error(
        this.translate.instant('poi.toastr.file_update_error'),
        this.translate.instant('common.error.error')
      );
      return throwError(() => new Error('POI ID is required for update'));
    }

    return from(
      PoiService.UpdatePoi(
        {
          id: poi.id,
          name: poi.name,
          description: poi.description,
          latitude: poi.latitude,
          longitude: poi.longitude,
        },
        initReq
      )
    ).pipe(
      map((response) => {
        this.toastr.success(
          this.translate.instant('poi.toastr.update_success'),
          this.translate.instant('common.success')
        );
        return {
          id: response.poi?.id,
          name: response.poi?.name,
          lat: response.poi?.latitude,
          long: response.poi?.longitude,
        };
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('poi.toastr.update_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }

  //  Delete a POI by its ID
  deletePoi(id: number): Observable<void> {
    const initReq = this.authInterceptor.interceptor(POI_PATH_PREFIX);
    return from(PoiService.DeletePoi({ id }, initReq)).pipe(
      map(() => {
        this.toastr.success(
          this.translate.instant('poi.toastr.delete_success'),
          this.translate.instant('common.success')
        );
      }),
      catchError((err) => {
        this.toastr.error(
          this.translate.instant('poi.toastr.delete_error'),
          this.translate.instant('common.error.error')
        );
        return throwError(() => err);
      })
    );
  }
}
