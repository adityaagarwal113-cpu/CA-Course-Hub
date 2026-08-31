import { 
  ProviderIntegrationConfig, 
  ProviderRawDataRecord 
} from '../../../types';
import { 
  IProviderConnector, 
  ConnectorFetchResult, 
  ConnectionValidationResult, 
  RawProductPayload 
} from '../types';

export abstract class BaseConnector implements IProviderConnector {
  public config: ProviderIntegrationConfig;

  constructor(config: ProviderIntegrationConfig) {
    this.config = config;
  }

  abstract validateConnection(): Promise<ConnectionValidationResult>;
  abstract fetchProducts(): Promise<ConnectorFetchResult>;

  protected async sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  protected async executeWithRetry<T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    initialDelayMs = 500
  ): Promise<T> {
    let lastError: any;
    let delay = initialDelayMs;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (err: any) {
        lastError = err;
        if (attempt < maxRetries) {
          await this.sleep(delay);
          delay *= 2; // exponential backoff
        }
      }
    }

    throw lastError || new Error(`Operation failed after ${maxRetries} attempts`);
  }

  protected sanitizeRawAttributes(rawObj: Record<string, any>): Record<string, any> {
    const sanitized: Record<string, any> = {};
    const disallowedKeys = ['token', 'password', 'secret', 'auth', 'bearer', 'cookie', 'session'];

    for (const [key, value] of Object.entries(rawObj)) {
      const lowerKey = key.toLowerCase();
      if (!disallowedKeys.some(dk => lowerKey.includes(dk))) {
        sanitized[key] = value;
      }
    }
    return sanitized;
  }
}
