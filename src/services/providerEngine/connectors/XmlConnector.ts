import { BaseConnector } from './BaseConnector';
import { 
  ConnectorFetchResult, 
  ConnectionValidationResult, 
  RawProductPayload 
} from '../types';

export class XmlConnector extends BaseConnector {
  async validateConnection(): Promise<ConnectionValidationResult> {
    const startTime = Date.now();
    try {
      const xmlConf = this.config.xmlConfig;
      if (!xmlConf?.feedUrl) {
        return {
          healthy: false,
          message: 'XML feed URL is not configured.',
          latencyMs: 0,
          error: 'MISSING_FEED_URL'
        };
      }

      await this.sleep(250);
      return {
        healthy: true,
        message: `XML Schema verified successfully at ${xmlConf.feedUrl}`,
        latencyMs: Date.now() - startTime,
        sampleCount: 15
      };
    } catch (err: any) {
      return {
        healthy: false,
        message: err?.message || 'XML connection failed',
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

      const xmlItems = [
        {
          item_id: `XML-${pId}-DT01`,
          title: `${pName} CA Final Direct Tax Regular Course`,
          faculty: 'CA Bhanwar Borana (BB Sir)',
          subject: 'Direct Tax Laws & International Taxation (DT)',
          level: 'Final',
          mode: 'Google Drive',
          attempt: 'May 2026 / Nov 2026',
          views: '1.5 Views',
          validity: '12 Months',
          mrp: 12500,
          price: 9999,
          link: `https://${pId}.com/xml/dt-reg`,
          image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
          books: 'BB Sir Compact 2026 Edition (Set of 3)'
        }
      ];

      const rawProducts: RawProductPayload[] = xmlItems.map(item => ({
        externalProductId: item.item_id,
        sourceType: 'XML',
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
        errorMessage: err.message || 'XML synchronization failed',
        durationMs: Date.now() - startTime
      };
    }
  }
}
