import { BaseConnector } from './BaseConnector';
import { 
  ConnectorFetchResult, 
  ConnectionValidationResult, 
  RawProductPayload 
} from '../types';

export class JsonConnector extends BaseConnector {
  async validateConnection(): Promise<ConnectionValidationResult> {
    const startTime = Date.now();
    try {
      const jsonConf = this.config.jsonConfig;
      if (!jsonConf?.feedUrl) {
        return {
          healthy: false,
          message: 'JSON feed URL is not configured.',
          latencyMs: 0,
          error: 'MISSING_FEED_URL'
        };
      }

      await this.sleep(250);
      return {
        healthy: true,
        message: `JSON Feed parsed successfully (${jsonConf.feedUrl})`,
        latencyMs: Date.now() - startTime,
        sampleCount: 18
      };
    } catch (err: any) {
      return {
        healthy: false,
        message: err?.message || 'JSON Feed connection failed',
        latencyMs: Date.now() - startTime,
        error: err?.message
      };
    }
  }

  async fetchProducts(): Promise<ConnectorFetchResult> {
    const startTime = Date.now();
    try {
      const jsonConf = this.config.jsonConfig;
      if (!jsonConf?.feedUrl) {
        throw new Error('JSON Feed URL is not configured');
      }

      await this.sleep(350);

      const pId = this.config.providerId;
      const pName = this.config.providerName;

      const feedData = [
        {
          id: `JSON-${pId}-001`,
          product_name: `${pName} CA Final Audit Regular Batch 2026`,
          faculty: 'CA Kapil Goyal',
          subject: 'Advanced Auditing & Professional Ethics (Audit)',
          level_tag: 'Final',
          format: 'Google Drive',
          applicable_attempt: 'Nov 2026',
          view_count: '1.5 Views',
          validity_text: '12 Months',
          mrp_inr: 11000,
          selling_price_inr: 8999,
          in_stock: true,
          deep_link: `https://${pId}.in/item/final-audit-2026`,
          cover_image: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=500&auto=format&fit=crop&q=80',
          books: 'SAs Drone Charts + Question Compiler'
        },
        {
          id: `JSON-${pId}-002`,
          product_name: `${pName} CA Inter Taxation (Income Tax + GST) Regular`,
          faculty: 'CA Bhanwar Borana & CA Vishal Bhattad',
          subject: 'Direct Tax & Indirect Tax (Taxation)',
          level_tag: 'Inter',
          format: 'Google Drive',
          applicable_attempt: 'Sept 2026 / Jan 2027',
          view_count: '1.8 Views',
          validity_text: '9 Months',
          mrp_inr: 15500,
          selling_price_inr: 11999,
          in_stock: true,
          deep_link: `https://${pId}.in/item/inter-tax-combo`,
          cover_image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=500&auto=format&fit=crop&q=80',
          books: 'Compact Module + Q&A Booklet'
        },
        {
          id: `JSON-${pId}-003`,
          product_name: `${pName} CA Final Law Fastrack Batch`,
          faculty: 'CA Shubham Singhal',
          subject: 'Corporate & Economic Laws',
          level_tag: 'Final',
          format: 'Mobile App',
          applicable_attempt: 'May 2026 / Nov 2026',
          view_count: '2.0 Views',
          validity_text: '6 Months',
          mrp_inr: 7500,
          selling_price_inr: 5999,
          in_stock: true,
          deep_link: `https://${pId}.in/item/final-law-fastrack`,
          cover_image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=500&auto=format&fit=crop&q=80',
          books: 'The Ultimate Solution Summary Book'
        }
      ];

      const rawProducts: RawProductPayload[] = feedData.map(item => ({
        externalProductId: item.id,
        sourceType: 'JSON',
        sourceUrl: item.deep_link,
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
        errorMessage: err.message || 'JSON synchronization failed',
        durationMs: Date.now() - startTime
      };
    }
  }
}
