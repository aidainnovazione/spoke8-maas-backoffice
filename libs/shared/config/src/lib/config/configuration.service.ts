import { Inject, Injectable, InjectionToken } from '@angular/core';
import { IConfiguration } from './configuration';

export const APP_CONFIG: InjectionToken<IConfiguration> =
  new InjectionToken<IConfiguration>('Application Configuration');

@Injectable({
  providedIn: 'root',
})
export class ConfigurationService {
  private configData: IConfiguration = {
    uiSettings: {},
    production: false,
    useHash: true,
    authConfig: {},
    enableOauth: false,
    mapConfig: {
      // baseLayer: {
      //   styleUrl: '',
      // },
      initialState: {
        lng: 12.5674,
        lat: 41.8719,
        zoom: 5,
      },
    },
    hostname: '',
  };

  public dockerArtifactory = '';
  public featuresList: string[] | undefined;
  public minDailyAlarmThreshold: string | undefined;
  public applicationCommandsAlwaysVisible: string[] | undefined;

  constructor(@Inject(APP_CONFIG) config: IConfiguration) {
    this.configData = config;

    this.configData = {
      ...config,
      features: config?.features?.map((f) => f.toLowerCase()),
    };
    this.minDailyAlarmThreshold = config.uiSettings?.['MinDailyAlarmThreshold'];
    this.applicationCommandsAlwaysVisible =
      config.uiSettings?.['ApplicationCommandsAlwaysVisible'];
  }

  get config(): IConfiguration {
    return this.configData;
  }

  //Now edge name is stored inside bucket configuration
  getEdgeName() {
    return this.configData?.storage?.bucket;
  }

  hasFeature(feature: string | string[]): boolean {
    if (feature instanceof Array) {
      return feature.some((f) =>
        this.configData?.features?.includes(f.toLowerCase())
      );
    }
    return Boolean(
      this.configData.features &&
        this.configData.features.includes(feature.toLowerCase())
    );
  }

  get logoUrl(): string | undefined {
    return this.configData?.uiSettings?.url;
  }

  get favicon(): string | undefined {
    return this.configData?.uiSettings?.favicon;
  }

  get storageUrl(): string {
    const storageConf = this.configData.storage;
    if (storageConf?.pathPrefix) {
      return `${storageConf.protocol}://${storageConf.host}:${storageConf.port}/${storageConf.pathPrefix}`;
    }
    return `${storageConf?.protocol}://${storageConf?.host}:${storageConf?.port}`;
  }
}
