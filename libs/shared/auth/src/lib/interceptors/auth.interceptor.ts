import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const oauthService = inject(OAuthService);

  if (!oauthService.hasValidAccessToken()) {
    return next(req);
  }

  const authHeader = `Bearer ${oauthService.getIdToken()}`;
  req = req.clone({
    setHeaders: {
      Authorization: authHeader,
    },
  });

  return next(req);
};
