import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, switchMap, tap } from 'rxjs/operators';

import { ConfigurationService } from '@shared/config';
import { AuthService } from './auth.service';

@Injectable()
export class AuthGuardWithForcedLogin {
  constructor(
    private authService: AuthService,
    private configSvc: ConfigurationService // private permissionsSvc: PermissionsApiService
  ) {}

  canActivate(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Observable<boolean> {
    if (!this.configSvc.config.enableOauth) {
      return of(true);
      // return this.permissionsSvc
      //   .getUserAllowedFeatures()
      //   .pipe(map((permissions) => !!permissions.length));
    }
    return this.authService.isDoneLoading$.pipe(
      filter((isDone) => isDone),
      switchMap(() => this.authService.isAuthenticated$),
      tap(
        (isAuthenticated) =>
          isAuthenticated || this.authService.login(state.url)
      ),
      filter(Boolean)
      // switchMap(() => this.permissionsSvc.getUserAllowedFeatures()),
      // map((permissions) => !!permissions.length)
    );
  }
}
