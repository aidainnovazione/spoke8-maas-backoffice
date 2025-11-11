import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { ConfigurationService } from '@shared/config';
import { OAuthService, OAuthStorage } from 'angular-oauth2-oidc';
import { BehaviorSubject, Observable, combineLatest } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private isAuthenticatedSubject$ = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject$.asObservable();

  private isDoneLoadingSubject$ = new BehaviorSubject<boolean>(false);
  public isDoneLoading$ = this.isDoneLoadingSubject$.asObservable();

  /**
   * Publishes `true` if and only if (a) all the asynchronous initial
   * login calls have completed or errorred, and (b) the user ended up
   * being authenticated.
   *
   * In essence, it combines:
   *
   * - the latest known state of whether the user is authorized
   * - whether the ajax calls for initial log in have all been done
   */
  public canActivateProtectedRoutes$: Observable<boolean> = combineLatest([
    this.isAuthenticated$,
    this.isDoneLoading$,
  ]).pipe(map((values) => values.every((b) => b)));

  private navigateToLoginPage() {
    this.router.navigateByUrl('/');
  }

  constructor(
    private oauthService: OAuthService,
    private router: Router,
    private config: ConfigurationService,
    private _storage: OAuthStorage
  ) {
    if (!this.config.config.enableOauth) {
      this.isDoneLoadingSubject$.next(true);
      this.isAuthenticatedSubject$.next(true);
      return;
    }

    // Useful for debugging:
    // this.oauthService.events.subscribe((event) => {
    //   if (event instanceof OAuthErrorEvent) {
    //     console.error('OAuthErrorEvent Object:', event);
    //   } else {
    //     console.warn('OAuthEvent Object:', event);
    //   }
    // });

    window.addEventListener('storage', (event) => {
      if (
        (event.key === 'auth_data_updated' && event.newValue !== null) ||
        event.key === null
      ) {
        // Auth data has been updated in localStorage
        this.isAuthenticatedSubject$.next(
          this.oauthService.hasValidAccessToken()
        );

        if (!this.oauthService.hasValidAccessToken()) {
          this.navigateToLoginPage();
        }
      }
    });

    this.oauthService.events.subscribe(() => {
      this.isAuthenticatedSubject$.next(
        this.oauthService.hasValidAccessToken()
      );
    });
    this.isAuthenticatedSubject$.next(this.oauthService.hasValidAccessToken());

    this.oauthService.events
      .pipe(
        filter((e) => ['session_terminated', 'session_error'].includes(e.type))
      )
      .subscribe(() => this.navigateToLoginPage());

    this.oauthService.setupAutomaticSilentRefresh();
  }

  public runInitialLoginSequence(): Promise<void> {
    // 0. LOAD CONFIG:
    // First we have to check to see how the IdServer is
    // currently configured:
    return (
      // 1. HASH LOGIN:
      // Try to log in via hash fragment after redirect back
      // from IdServer from initImplicitFlow:
      this.oauthService
        .tryLogin()

        .then(() => {
          if (this.oauthService.hasValidAccessToken()) {
            return Promise.resolve();
          }
          return Promise.reject('Not logged in');
          // 2. SILENT LOGIN:
          // Try to log in via a refresh because then we can prevent
          // needing to redirect the user:
          // TODO: understand why this take so long to resolve
          // return this.oauthService
          //   .silentRefresh()
          //   .then(() => {
          //     return Promise.resolve();
          //   })
          //   .catch((result) => {
          //     // Subset of situations from https://openid.net/specs/openid-connect-core-1_0.html#AuthError
          //     // Only the ones where it's reasonably sure that sending the
          //     // user to the IdServer will help.
          //     const errorResponsesRequiringUserInteraction = [
          //       'interaction_required',
          //       'login_required',
          //       'account_selection_required',
          //       'consent_required',
          //     ];

          //     if (
          //       result &&
          //       result.reason &&
          //       errorResponsesRequiringUserInteraction.indexOf(
          //         result.reason.error,
          //       ) >= 0
          //     ) {
          //       // 3. ASK FOR LOGIN:
          //       // At this point we know for sure that we have to ask the
          //       // user to log in, so we redirect them to the IdServer to
          //       // enter credentials.
          //       //
          //       // Enable this to ALWAYS force a user to login.
          //       // this.login();
          //       //
          //       // Instead, we'll now do this:
          //       console.warn(
          //         'User interaction is needed to log in, we will wait for the user to manually log in.',
          //       );
          //       return Promise.resolve();
          //     }

          //     // We can't handle the truth, just pass on the problem to the
          //     // next handler.
          //     return Promise.reject(result);
          //   });
        })

        .then(() => {
          this.isDoneLoadingSubject$.next(true);

          // Check for the strings 'undefined' and 'null' just to be sure. Our current
          // login(...) should never have this, but in case someone ever calls
          // initImplicitFlow(undefined | null) this could happen.
          if (
            this.oauthService.state &&
            this.oauthService.state !== 'undefined' &&
            this.oauthService.state !== 'null'
          ) {
            let stateUrl = this.oauthService.state;
            if (stateUrl.startsWith('/') === false) {
              stateUrl = decodeURIComponent(stateUrl);
            }

            this.router.navigateByUrl(stateUrl);
          }
        })
        .catch(() => this.isDoneLoadingSubject$.next(true))
    );
  }

  public login(targetUrl?: string) {
    this.oauthService.initLoginFlow(targetUrl || this.router.url);
  }

  public logout() {
    if (this.config.config.enableOauth) {
      this.oauthService.logOut();
      this._storage.setItem('auth_data_updated', Date.now().toString());
      this._storage.removeItem('auth_data_updated');
    }
  }
  public refresh() {
    this.oauthService.silentRefresh();
  }
  public hasValidToken() {
    return this.oauthService.hasValidAccessToken();
  }

  // These normally won't be exposed from a service like this, but
  // for debugging it makes sense.
  public get username(): string {
    const claims = this.oauthService.getIdentityClaims();
    if (!claims) return 'anonymous';

    return (
      claims?.[this.config.config?.usernameClaim || 'sub'] ||
      claims?.[this.config.config?.emailClaim || 'email']
    );
  }
}
