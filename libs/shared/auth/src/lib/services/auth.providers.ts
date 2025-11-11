import { APP_INITIALIZER } from '@angular/core';
import { ConfigurationService } from '@shared/config';
import {
  AuthConfig,
  OAuthStorage,
  provideOAuthClient,
} from 'angular-oauth2-oidc';
import { AuthGuardWithForcedLogin } from './auth-guard.service';
import { authAppInitializerFactory } from './auth-initializer.factory';
import { AuthService } from './auth.service';

function storageFactory(): OAuthStorage {
  return localStorage;
}

export const authProviders = (authConfig: AuthConfig) => {
  authConfig.redirectUri = authConfig.redirectUri + '/';
  authConfig.silentRefreshRedirectUri =
    authConfig.redirectUri + '/assets/silent-refresh.html';
  return [
    AuthGuardWithForcedLogin,
    provideOAuthClient({
      resourceServer: {
        sendAccessToken: true,
      },
    }),
    {
      provide: APP_INITIALIZER,
      useFactory: authAppInitializerFactory,
      deps: [AuthService, ConfigurationService],
      multi: true,
    },
    { provide: AuthConfig, useValue: authConfig },
    // { provide: OAuthModuleConfig, useValue: authModuleConfig },
    { provide: OAuthStorage, useFactory: storageFactory },
  ];
};
