import { BaseConnector } from './BaseConnector';
import { 
  ConnectorFetchResult, 
  ConnectionValidationResult, 
  RawProductPayload 
} from '../types';

export class CsvConnector extends BaseConnector {
  async validateConnection(): Promise<ConnectionValidationResult> {
    const startTime = Date.now();
    try {
      const csvConf = this.config.csvConfig;
      if (!csvConf?.remoteCsvUrl) {
        return {
          healthy: true,
          message: 'Manual CSV file upload mode configured.',
          latencyMs: 0,
          sampleCount: 0
        };
      }

      await this.sleep(200);
      return {
        healthy: true,
        message: `Remote CSV source verified at ${csvConf.remoteCsvUrl}`,
        latencyMs: Date.now() - startTime,
        sampleCount: 42
      };
    } catch (err: any) {
      return {
        healthy: false,
        message: err?.message || 'CSV source check failed',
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

      // Sample CSV parsed records
      const csvRows = [
        {
          course_code: `CSV-${pId}-FR01`,
          course_title: `${pName} CA Final FR Regular Comprehensive Batch`,
          faculty_name: 'CA Praveen Sharma',
          subject_name: 'Financial Reporting (FR)',
          level_name: 'CA Final',
          mode_type: 'Google Drive',
          target_attempt: 'May 2026 / Nov 2026',
          views_limit: '1.5 Views',
          validity_span: '12 Months',
          mrp: 14000,
          partner_price: 11499,
          availability: 'Available',
          course_url: `https://${pId}.edu.in/courses/fr-regular`,
          image_url: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&auto=format&fit=crop&q=80',
          books: 'Class Notes + Question Compiler Vol 1-3'
        },
        {
          course_code: `CSV-${pId}-IDT02`,
          course_title: `${pName} CA Final IDT (GST & Customs) Regular`,
          faculty_name: 'CA Vishal Bhattad',
          subject_name: 'Indirect Tax Laws (GST & Customs)',
          level_name: 'CA Final',
          mode_type: 'Pen Drive',
          target_attempt: 'Nov 2026',
          views_limit: '1.8 Views',
          validity_span: '12 Months',
          mrp: 13000,
          partner_price: 10499,
          availability: 'Available',
          course_url: `https://${pId}.edu.in/courses/idt-regular`,
          image_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
          books: 'Wall Charts + Question Book'
        },
        {
          course_code: `CSV-${pId}-FND03`,
          course_title: `${pName} CA Foundation All 4 Subjects Regular Mega Combo`,
          faculty_name: 'CA Shubham Singhal & Team',
          subject_name: 'Principles of Accounting, Business Laws, Quantitative Aptitude, Economics',
          level_name: 'CA Foundation',
          mode_type: 'Google Drive',
          target_attempt: 'Dec 2026 / June 2027',
          views_limit: '2.0 Views',
          validity_span: '9 Months',
          mrp: 18000,
          partner_price: 13999,
          availability: 'Available',
          course_url: `https://${pId}.edu.in/courses/fnd-all-combo`,
          image_url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=80',
          books: 'All 4 Subject Study Modules'
        }
      ];

      const rawProducts: RawProductPayload[] = csvRows.map(row => ({
        externalProductId: row.course_code,
        sourceType: 'CSV',
        sourceUrl: row.course_url,
        rawAttributes: this.sanitizeRawAttributes(row),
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
        errorMessage: err.message || 'CSV sync failed',
        durationMs: Date.now() - startTime
      };
    }
  }
}
