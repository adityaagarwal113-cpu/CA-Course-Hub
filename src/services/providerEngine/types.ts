import { 
  ProviderIntegrationConfig, 
  ProviderRawDataRecord, 
  Course, 
  Combo 
} from '../../types';

export interface RawProductPayload {
  externalProductId: string;
  sourceType: string;
  sourceUrl?: string;
  rawAttributes: Record<string, any>;
  retrievedAt: string;
}

export interface ConnectorFetchResult {
  success: boolean;
  rawProducts: RawProductPayload[];
  errorMessage?: string;
  statusCode?: number;
  durationMs: number;
}

export interface ConnectionValidationResult {
  healthy: boolean;
  message: string;
  latencyMs: number;
  sampleCount?: number;
  error?: string;
}

export interface IProviderConnector {
  config: ProviderIntegrationConfig;
  validateConnection(): Promise<ConnectionValidationResult>;
  fetchProducts(): Promise<ConnectorFetchResult>;
  fetchAvailability?(productIds: string[]): Promise<Record<string, string>>;
  fetchPrices?(productIds: string[]): Promise<Record<string, { mrp?: number; partnerPrice?: number }>>;
}

export interface NormalizedItem {
  isCombo: boolean;
  externalProductId: string;
  providerId: string;
  courseData?: Partial<Course>;
  comboData?: Partial<Combo>;
  rawRecord: RawProductPayload;
}

export interface ValidationReport {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}
