import { ConfigurationService } from '@shared/config';
import { AuthService } from './auth.service';

export function authAppInitializerFactory(
  authService: AuthService,
  config: ConfigurationService
): () => Promise<void> {
  if (!config.config.enableOauth) {
    return () => Promise.resolve();
  }
  return () => authService.runInitialLoginSequence();
}
