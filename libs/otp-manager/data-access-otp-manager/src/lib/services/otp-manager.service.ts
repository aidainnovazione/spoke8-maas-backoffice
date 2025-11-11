import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  CreateMultiTransitFeedRequest,
  CreateMultiTransitFeedResponse,
  CreateTransitFeedRequest,
  CreateTransitFeedResponse,
  ListTransitFeedRequest,
  ListTransitFeedResponse,
  OTP_BUILDER_PATH_PREFIX,
  TransitFeedFileRequest,
  TransitFeedFileResponse,
  TransitFeedResponse,
  TransitFeedService,
  UpdateTransitFeedRequest,
  UpdateTransitFeedResponse,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, map, Observable, switchMap, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OtpManagerService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly translateService = inject(TranslateService);
  private readonly toastrService = inject(ToastrService);

  public createTransitFeed(
    req: CreateTransitFeedRequest
  ): Observable<CreateTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.CreateTransitFeed(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.CREATED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.CREATED_FAILED')
        );
        throw error;
      })
    );
  }

  public createMultipleTransitFeeds(
    req: CreateMultiTransitFeedRequest
  ): Observable<CreateMultiTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.CreateMultiTransitFeed(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.MULTI_CREATED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.MULTI_CREATED_FAILED')
        );
        throw error;
      })
    );
  }

  public getTransitFeedById(id: number): Observable<TransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.GetTransitFeedById({ id }, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.FETCH_FAILED')
        );
        throw error;
      })
    );
  }

  public listTransitFeeds(
    req: ListTransitFeedRequest = {}
  ): Observable<ListTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.ListTransitFeed(req, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.LIST_FAILED')
        );
        throw error;
      })
    );
  }

  public updateTransitFeed(
    req: UpdateTransitFeedRequest
  ): Observable<UpdateTransitFeedResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.UpdateTransitFeed(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.UPDATED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.UPDATED_FAILED')
        );
        throw error;
      })
    );
  }

  public uploadFile(
    file: File,
    feedId: string,
    type?: string,
    region?: string
  ): Observable<TransitFeedFileResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);

    return from(file.arrayBuffer()).pipe(
      map((arrayBuf: ArrayBuffer) => {
        return {
          file: {
            filename: file.name,
            content_type: file.type,
            content: new Uint8Array(arrayBuf),
          },
          feed_id: feedId,
          type,
          region,
        } as TransitFeedFileRequest;
      }),
      switchMap((request: TransitFeedFileRequest) =>
        from(TransitFeedService.UploadFile(request, initReq))
      ),
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.FILE_UPLOAD_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.FILE_UPLOAD_FAILED')
        );
        throw err;
      })
    );
  }

  public deleteTransitFeed(id: number): Observable<void> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(TransitFeedService.DeleteTransitFeed({ id }, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('TRANSIT_FEED.DELETED_SUCCESS')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('TRANSIT_FEED.DELETED_FAILED')
        );
        throw error;
      })
    );
  }
}
