import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  AuthInterceptorService,
  DeleteinstanceResponse,
  InstanceRequest,
  InstanceResponse,
  InstanceService,
  ListInstancesResponse,
  OTP_BUILDER_PATH_PREFIX,
} from '@proto';
import { ToastrService } from 'ngx-toastr';
import { catchError, from, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class InstanceManagerService {
  private readonly authInterceptor = inject(AuthInterceptorService);
  private readonly translateService = inject(TranslateService);
  private readonly toastrService = inject(ToastrService);

  public createInstance(req: InstanceRequest): Observable<InstanceResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(InstanceService.CreateInstance(req, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('INSTANCE.CREATED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('INSTANCE.CREATE_FAILED')
        );
        throw error;
      })
    );
  }

  public getInstance(id: number): Observable<InstanceResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(InstanceService.GetInstance({ id }, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('INSTANCE.GET_FAILED')
        );
        throw error;
      })
    );
  }

  public listInstances(): Observable<ListInstancesResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(InstanceService.ListInstances({}, initReq)).pipe(
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('INSTANCE.LIST_FAILED')
        );
        throw error;
      })
    );
  }

  public deleteInstance(id: number): Observable<DeleteinstanceResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(InstanceService.DeleteInstance({ id }, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('INSTANCE.DELETED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('INSTANCE.DELETE_FAILED')
        );
        throw error;
      })
    );
  }

  public startInstance(id: number): Observable<InstanceResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(InstanceService.StartInstance({ id }, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('INSTANCE.STARTED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('INSTANCE.START_FAILED')
        );
        throw error;
      })
    );
  }

  public stopInstance(id: number): Observable<InstanceResponse> {
    const initReq = this.authInterceptor.interceptor(OTP_BUILDER_PATH_PREFIX);
    return from(InstanceService.StopInstance({ id }, initReq)).pipe(
      tap(() =>
        this.toastrService.success(
          this.translateService.instant('INSTANCE.STOPPED')
        )
      ),
      catchError((error) => {
        this.toastrService.error(
          this.translateService.instant('INSTANCE.STOP_FAILED')
        );
        throw error;
      })
    );
  }
}
