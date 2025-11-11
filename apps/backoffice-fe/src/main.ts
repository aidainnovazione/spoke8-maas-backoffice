import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { importProvidersFrom, inject } from '@angular/core';
import { provideNativeDateAdapter } from '@angular/material/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import {
  provideRouter,
  RouterFeatures,
  withComponentInputBinding,
  withEnabledBlockingInitialNavigation,
  withHashLocation,
} from '@angular/router';
import { InMemoryCache } from '@apollo/client/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { authInterceptor, authProviders } from '@shared/auth';
import { APP_CONFIG } from '@shared/config';
import { provideApollo } from 'apollo-angular';
import { HttpLink } from 'apollo-angular/http';
import { MonacoEditorModule } from 'ngx-monaco-editor-v2';
import { provideToastr } from 'ngx-toastr';
import { AppComponent } from './app/app.component';
import { appRoutes } from './app/app.routes';

const httpLoaderFactory: (http: HttpClient) => TranslateHttpLoader = (
  http: HttpClient
) => new TranslateHttpLoader(http, 'i18n/', '.json');

fetch('api/config')
  .then((response) => response.json())
  .then((config) => {
    const routerFeatures: RouterFeatures[] = [
      withEnabledBlockingInitialNavigation(),
    ];
    if (config.useHash) {
      routerFeatures.push(withHashLocation());
    }
    bootstrapApplication(AppComponent, {
      providers: [
        provideRouter(
          appRoutes,
          ...routerFeatures,
          withComponentInputBinding()
        ),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideAnimations(),
        { provide: APP_CONFIG, useValue: config },
        authProviders(config.authConfig),
        provideToastr(),
        importProvidersFrom([
          TranslateModule.forRoot({
            loader: {
              provide: TranslateLoader,
              useFactory: httpLoaderFactory,
              deps: [HttpClient],
            },
          }),
          MonacoEditorModule.forRoot(),
        ]),
        provideNativeDateAdapter(),
        provideApollo(() => {
          const httpLink = inject(HttpLink);
          return {
            cache: new InMemoryCache(),
            link: httpLink.create({
              uri: ' https://maps.dev.aida-labs.it/otp/gtfs/v1',
            }),
          };
        }),
      ],
    }).catch((err) => console.error(err));
  });
