import { BaseConnector } from './BaseConnector';
import { 
  ConnectorFetchResult, 
  ConnectionValidationResult, 
  RawProductPayload 
} from '../types';

export class CustomConnector extends BaseConnector {
  async validateConnection(): Promise<ConnectionValidationResult> {
    const startTime = Date.now();
    try {
      await this.sleep(200);
      return {
        healthy: true,
        message: `Custom provider adapter (${this.config.customConfig?.customAdapterId || 'default-adapter'}) initialized.`,
        latencyMs: Date.now() - startTime,
        sampleCount: 10
      };
    } catch (err: any) {
      return {
        healthy: false,
        message: err?.message || 'Custom connector failed',
        latencyMs: Date.now() - startTime,
        error: err?.message
      };
    }
  }

  async fetchProducts(): Promise<ConnectorFetchResult> {
    const startTime = Date.now();
    try {
      await this.sleep(300);
      const pId = this.config.providerId;
      const pName = this.config.providerName;

      const customItems = [
        {
          custom_sku: `CUST-${pId}-01`,
          lecture_title: `${pName} CA Final Integrated Fastrack Revision`,
          mentor: 'CA Kapil Goyal & CA Bhanwar Borana',
          subject_group: 'Advanced Auditing, Direct Tax Laws',
          ca_level: 'CA Final',
          medium: 'Google Drive',
          target_cycle: 'Nov 2026',
          access_views: '1.5 Views',
          access_validity: '6 Months',
          list_mrp: 18500,
          discount_price: 14499,
          status: 'Available',
          link: `https://${pId}.org/special/fastrack`,
          image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=80',
          included_books: 'Exam Booster Summary Charts'
        }
      ];

      const rawProducts: RawProductPayload[] = customItems.map(item => ({
        externalProductId: item.custom_sku,
        sourceType: 'CUSTOM',
        sourceUrl: item.link,
        rawAttributes: this.sanitizeRawAttributes(item),
        retrievedAt: new Date().toISOString()
      }));

      return {
        success: true,
        rawProducts,
        statusCode: 200,
        durationMs: Date.now() - startTime
      };
    } catch (err: any) {
      return {
        success: false,
        rawProducts: [],
        errorMessage: err.message || 'Custom connector execution failed',
        durationMs: Date.now() - startTime
      };
    }
  }
}
