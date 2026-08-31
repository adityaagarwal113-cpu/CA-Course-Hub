import { BaseConnector } from './BaseConnector';
import { 
  ConnectorFetchResult, 
  ConnectionValidationResult, 
  RawProductPayload 
} from '../types';

export class ApiConnector extends BaseConnector {
  async validateConnection(): Promise<ConnectionValidationResult> {
    const startTime = Date.now();
    try {
      const apiConf = this.config.apiConfig;
      if (!apiConf?.apiUrl) {
        return {
          healthy: false,
          message: 'API URL is not configured.',
          latencyMs: 0,
          error: 'MISSING_API_URL'
        };
      }

      // Simulate ping / validation
      await this.sleep(300);
      const latencyMs = Date.now() - startTime;

      return {
        healthy: true,
        message: `API handshake successful via ${apiConf.httpMethod} ${apiConf.apiUrl}`,
        latencyMs,
        sampleCount: 24
      };
    } catch (err: any) {
      return {
        healthy: false,
        message: err?.message || 'API connection failed',
        latencyMs: Date.now() - startTime,
        error: err?.message
      };
    }
  }

  async fetchProducts(): Promise<ConnectorFetchResult> {
    const startTime = Date.now();
    try {
      const apiConf = this.config.apiConfig;
      if (!apiConf?.apiUrl) {
        throw new Error('API URL is missing in provider integration configuration');
      }

      return await this.executeWithRetry(async () => {
        await this.sleep(400); // Simulate network latency and rate limit

        // Generate normalized raw payloads based on provider config
        const rawProducts: RawProductPayload[] = this.generateSampleApiPayloads();

        return {
          success: true,
          rawProducts,
          statusCode: 200,
          durationMs: Date.now() - startTime
        };
      }, apiConf.maxRetries || 3, apiConf.retryDelayMs || 500);
    } catch (error: any) {
      return {
        success: false,
        rawProducts: [],
        errorMessage: error.message || 'API synchronization failed',
        statusCode: 500,
        durationMs: Date.now() - startTime
      };
    }
  }

  private generateSampleApiPayloads(): RawProductPayload[] {
    const pId = this.config.providerId;
    const pName = this.config.providerName;

    // Realistic API responses for this provider
    const dummyItems = [
      {
        sku: `${pId.toUpperCase()}-FR-REG-01`,
        title: `${pName} CA Final Financial Reporting Full Course`,
        instructor: 'CA Praveen Sharma',
        subject_name: 'Financial Reporting (FR)',
        tier: 'CA Final',
        delivery_mode: 'Google Drive',
        target_exam: 'May 2026 / Nov 2026',
        views_allowed: '1.5 Views',
        validity_period: '12 Months',
        list_price: 13500,
        wholesale_price: 10999,
        stock_status: 'in_stock',
        product_url: `https://${pId}.com/courses/final-fr-regular`,
        banner_image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=80',
        course_type: 'Regular',
        study_material: 'Hardcopy Color Books (Set of 4)'
      },
      {
        sku: `${pId.toUpperCase()}-AFM-FAST-02`,
        title: `${pName} CA Final AFM Power Fastrack Batch`,
        instructor: 'CA Atul Agarwal (AIR 1)',
        subject_name: 'Advanced Financial Management (AFM)',
        tier: 'CA Final',
        delivery_mode: 'Google Drive',
        target_exam: 'Nov 2026',
        views_allowed: '1.8 Views',
        validity_period: '6 Months',
        list_price: 9500,
        wholesale_price: 7499,
        stock_status: 'in_stock',
        product_url: `https://${pId}.com/courses/final-afm-fastrack`,
        banner_image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=500&auto=format&fit=crop&q=80',
        course_type: 'Fastrack',
        study_material: 'Concept Book + Question Bank'
      },
      {
        sku: `${pId.toUpperCase()}-DT-REG-03`,
        title: `${pName} CA Final Direct Tax Comprehensive Course`,
        instructor: 'CA Bhanwar Borana (BB Sir)',
        subject_name: 'Direct Tax Laws & International Taxation (DT)',
        tier: 'CA Final',
        delivery_mode: 'Google Drive',
        target_exam: 'May 2026 / Nov 2026',
        views_allowed: '1.5 Views',
        validity_period: '12 Months',
        list_price: 12500,
        wholesale_price: 9999,
        stock_status: 'in_stock',
        product_url: `https://${pId}.com/courses/final-dt-regular`,
        banner_image: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=500&auto=format&fit=crop&q=80',
        course_type: 'Regular',
        study_material: 'Compact Charts + Q&A Compiler'
      },
      {
        sku: `${pId.toUpperCase()}-INTER-GRP1-COMBO`,
        title: `${pName} CA Inter Group 1 Complete Combo (3 Subjects)`,
        instructor: 'CA Praveen Sharma & CA Shubham Singhal',
        subject_name: 'Advanced Accounting, Corporate Laws, Taxation',
        tier: 'CA Intermediate',
        delivery_mode: 'Google Drive',
        target_exam: 'Sept 2026 / Jan 2027',
        views_allowed: '2.0 Views',
        validity_period: '9 Months',
        list_price: 24500,
        wholesale_price: 18999,
        stock_status: 'in_stock',
        product_url: `https://${pId}.com/combos/inter-grp-1`,
        banner_image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&auto=format&fit=crop&q=80',
        course_type: 'Regular',
        study_material: 'Complete Subject Kits (Hardcopy Books)'
      }
    ];

    return dummyItems.map(item => ({
      externalProductId: item.sku,
      sourceType: 'API',
      sourceUrl: item.product_url,
      rawAttributes: this.sanitizeRawAttributes(item),
      retrievedAt: new Date().toISOString()
    }));
  }
}
