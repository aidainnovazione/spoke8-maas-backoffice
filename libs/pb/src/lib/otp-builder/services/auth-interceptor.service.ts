import { inject, Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { InitReq } from '../../fetch.pb';

@Injectable({
  providedIn: 'root',
})
export class AuthInterceptorService {
  private readonly oauthService = inject(OAuthService);

  public interceptor(pathPrefix: string): InitReq {
    const authHeader = `Bearer ${this.oauthService.getIdToken()}`;
    return {
      pathPrefix: pathPrefix,
      headers: {
        Authorization: authHeader,
      },
    };
  }
}

export const OTP_BUILDER_PATH_PREFIX = 'otpbuilder';
export const POI_PATH_PREFIX = 'poi';
