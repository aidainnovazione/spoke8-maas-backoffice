import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  BuildConfig,
  BuildRequest,
  BuildResponse,
  DeleteBuildRequest,
  DeleteBuildResponse,
  ListBuildsResponse,
  OTP_BUILDER_PATH_PREFIX,
  OTPBuilderService,
  StartBuildRequest,
  StopBuildRequest,
  UpdateBuildRequest,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class OtpBuilderService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly translateService = inject(TranslateService);
  private readonly toastrService = inject(ToastrService);

  public createBuild(req: BuildConfig): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.CreateBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.CREATED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.CREATED_FAILED')
        );
        throw err;
      })
    );
  }

  public startBuild(req: StartBuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.StartBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.STARTED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.STARTED_FAILED')
        );
        throw err;
      })
    );
  }

  public stopBuild(req: StopBuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.StopBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.STOPPED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.STOPPED_FAILED')
        );
        throw err;
      })
    );
  }

  public getBuild(req: BuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.GetBuild(req, initReq)).pipe(
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.FETCH_FAILED')
        );
        throw err;
      })
    );
  }

  public listBuilds(): Observable<ListBuildsResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.ListBuilds({}, initReq)).pipe(
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.LIST_FAILED')
        );
        throw err;
      })
    );
  }

  public updateBuild(req: UpdateBuildRequest): Observable<BuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.UpdateBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.UPDATED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.UPDATED_FAILED')
        );
        throw err;
      })
    );
  }

  public deleteBuild(req: DeleteBuildRequest): Observable<DeleteBuildResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(OTPBuilderService.DeleteBuild(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('BUILD.DELETED_SUCCESS')
        )
      ),
      catchError((err) => {
        this.toastrService.error(
          this.translateService.instant('BUILD.DELETED_FAILED')
        );
        throw err;
      })
    );
  }
}
