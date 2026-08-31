import { 
  ProviderIntegrationConfig, 
  Course, 
  Combo, 
  SyncJobRecord, 
  ProviderRawDataRecord, 
  StagingProduct, 
  PriceHistoryRecord, 
  AvailabilityHistoryRecord, 
  CatalogueAnomalyAlert, 
  ProviderEngineType 
} from '../../types';
import { IProviderConnector, ConnectorFetchResult, NormalizedItem } from './types';
import { ApiConnector } from './connectors/ApiConnector';
import { JsonConnector } from './connectors/JsonConnector';
import { CsvConnector } from './connectors/CsvConnector';
import { XmlConnector } from './connectors/XmlConnector';
import { ScraperConnector } from './connectors/ScraperConnector';
import { CustomConnector } from './connectors/CustomConnector';
import { Normalizer } from './normalizer';
import { Validator } from './validator';
import { ChangeDetector, ProductMatchResult } from './changeDetector';
import { DataService } from '../dataService';

export class SyncEngine {
  public static createConnector(config: ProviderIntegrationConfig): IProviderConnector {
    switch (config.integrationType) {
      case 'API':
        return new ApiConnector(config);
      case 'JSON':
        return new JsonConnector(config);
      case 'CSV':
        return new CsvConnector(config);
      case 'XML':
        return new XmlConnector(config);
      case 'AUTHORIZED_SCRAPER':
        return new ScraperConnector(config);
      case 'CUSTOM':
      default:
        return new CustomConnector(config);
    }
  }

  public static async syncProvider(
    providerId: string,
    triggeredBy: 'SCHEDULED' | 'MANUAL' | 'WEBHOOK' | 'SYSTEM' = 'MANUAL'
  ): Promise<SyncJobRecord> {
    const startTime = Date.now();
    const syncJobId = `sync_${providerId}_${Date.now()}`;

    const config = DataService.getProviderConfig(providerId);
    if (!config) {
      const failedJob: SyncJobRecord = {
        syncJobId,
        providerId,
        providerName: providerId,
        startedAt: new Date(startTime).toISOString(),
        completedAt: new Date().toISOString(),
        status: 'FAILED',
        recordsFetched: 0,
        recordsCreated: 0,
        recordsUpdated: 0,
        recordsUnchanged: 0,
        recordsRemoved: 0,
        priceChangesCount: 0,
        availabilityChangesCount: 0,
        errors: [`Configuration not found for providerId: ${providerId}`],
        durationMs: Date.now() - startTime,
        triggeredBy
      };
      DataService.saveSyncJob(failedJob);
      return failedJob;
    }

    const jobRecord: SyncJobRecord = {
      syncJobId,
      providerId: config.providerId,
      providerName: config.providerName,
      startedAt: new Date(startTime).toISOString(),
      status: 'RUNNING',
      recordsFetched: 0,
      recordsCreated: 0,
      recordsUpdated: 0,
      recordsUnchanged: 0,
      recordsRemoved: 0,
      priceChangesCount: 0,
      availabilityChangesCount: 0,
      errors: [],
      durationMs: 0,
      triggeredBy
    };

    DataService.saveSyncJob(jobRecord);

    try {
      const connector = this.createConnector(config);

      // 1. Fetch
      const fetchResult: ConnectorFetchResult = await connector.fetchProducts();

      if (!fetchResult.success) {
        throw new Error(fetchResult.errorMessage || 'Connector failed to fetch catalog data');
      }

      const rawItems = fetchResult.rawProducts;
      jobRecord.recordsFetched = rawItems.length;

      // Store raw records
      const rawRecordsToSave: ProviderRawDataRecord[] = rawItems.map(r => ({
        recordId: `raw_${providerId}_${r.externalProductId}_${Date.now()}`,
        providerId: config.providerId,
        sourceType: config.integrationType,
        sourceUrl: r.sourceUrl,
        externalProductId: r.externalProductId,
        rawData: r.rawAttributes,
        retrievedAt: r.retrievedAt,
        syncId: syncJobId
      }));
      DataService.saveRawRecords(rawRecordsToSave);

      // 2. Normalize and Validate
      const existingCourses = DataService.getCourses();
      const existingCombos = DataService.getCombos();
      const providerExistingCourses = existingCourses.filter(c => c.providerId === config.providerId);
      const providerExistingCombos = existingCombos.filter(c => c.providerId === config.providerId);
      const totalExisting = providerExistingCourses.length + providerExistingCombos.length;

      // 3. Safety Check on Total Disappearance
      const safetyAlert = ChangeDetector.checkCatalogueSafety(rawItems.length, totalExisting, config);
      if (safetyAlert) {
        DataService.saveAnomalyAlert(safetyAlert);
        jobRecord.errors.push(`CATALOGUE SAFETY ALERT: ${safetyAlert.title}.`);
      }

      // 4. Process Each Item
      for (const raw of rawItems) {
        try {
          const normalized: NormalizedItem = Normalizer.normalize(raw, config);
          const valReport = Validator.validate(normalized);

          if (!valReport.isValid) {
            jobRecord.errors.push(`Product [${raw.externalProductId}] validation failed: ${valReport.errors.join(', ')}`);
            continue;
          }

          // Match against existing
          const match: ProductMatchResult = ChangeDetector.matchProduct(
            normalized,
            existingCourses,
            existingCombos
          );

          const change = ChangeDetector.detectItemChanges(normalized, match, config);

          if (change.changeType === 'NEW') {
            if (config.autoPublish && !config.requiresApproval && !match.isDuplicateFlagged) {
              if (normalized.isCombo) {
                DataService.addCombo(normalized.comboData as Combo);
              } else {
                DataService.addCourse(normalized.courseData as Course);
              }
              jobRecord.recordsCreated++;
            } else {
              // Place in Staging Queue
              const staging: StagingProduct = {
                stagingId: `stg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
                providerId: config.providerId,
                providerName: config.providerName,
                externalProductId: raw.externalProductId,
                productType: normalized.isCombo ? 'combo' : 'course',
                proposedData: normalized.isCombo ? normalized.comboData! : normalized.courseData!,
                validationErrors: valReport.errors,
                status: match.isDuplicateFlagged ? 'DUPLICATE_FLAGGED' : 'PENDING_APPROVAL',
                confidenceScore: match.confidenceScore,
                matchReason: match.matchReason,
                detectedChangeType: 'NEW',
                createdAt: new Date().toISOString()
              };
              DataService.saveStagingProduct(staging);
              jobRecord.recordsCreated++;
            }
          } else if (change.changeType === 'PRICE_CHANGED') {
            jobRecord.priceChangesCount++;
            if (change.priceHistory) {
              DataService.savePriceHistory(change.priceHistory);
            }

            if (!change.requiresPriceApproval && change.existingId) {
              if (normalized.isCombo) {
                DataService.updateCombo(change.existingId, {
                  mrp: normalized.comboData?.mrp,
                  partnerPrice: normalized.comboData?.partnerPrice,
                  discountAmount: normalized.comboData?.discountAmount,
                  discountPercentage: normalized.comboData?.discountPercentage,
                  lastSyncedAt: new Date().toISOString()
                });
              } else {
                DataService.updateCourse(change.existingId, {
                  mrp: normalized.courseData?.mrp,
                  partnerPrice: normalized.courseData?.partnerPrice,
                  discountAmount: normalized.courseData?.discountAmount,
                  discountPercentage: normalized.courseData?.discountPercentage,
                  lastSyncedAt: new Date().toISOString()
                });
              }
              jobRecord.recordsUpdated++;
            } else {
              // Pending price approval
              jobRecord.recordsUpdated++;
            }
          } else if (change.changeType === 'AVAILABILITY_CHANGED') {
            jobRecord.availabilityChangesCount++;
            if (change.availabilityHistory) {
              DataService.saveAvailabilityHistory(change.availabilityHistory);
            }
            if (change.existingId) {
              if (normalized.isCombo) {
                DataService.updateCombo(change.existingId, {
                  availability: normalized.comboData?.availability,
                  active: normalized.comboData?.availability === 'Available',
                  lastSyncedAt: new Date().toISOString()
                });
              } else {
                DataService.updateCourse(change.existingId, {
                  availability: normalized.courseData?.availability,
                  active: normalized.courseData?.availability === 'Available',
                  lastSyncedAt: new Date().toISOString()
                });
              }
              jobRecord.recordsUpdated++;
            }
          } else {
            jobRecord.recordsUnchanged++;
          }
        } catch (itemErr: any) {
          jobRecord.errors.push(`Item processing error: ${itemErr.message}`);
        }
      }

      // Update provider config state
      const nowIso = new Date().toISOString();
      config.lastSyncAt = nowIso;
      config.lastSuccessfulSyncAt = nowIso;
      config.healthScore = jobRecord.errors.length > 0 ? 'WARNING' : 'HEALTHY';
      config.integrationStatus = 'HEALTHY';
      DataService.saveProviderConfig(config);

      jobRecord.status = jobRecord.errors.length > 0 ? 'PARTIAL_SUCCESS' : 'SUCCESS';
      jobRecord.completedAt = nowIso;
      jobRecord.durationMs = Date.now() - startTime;
      DataService.saveSyncJob(jobRecord);

      return jobRecord;
    } catch (err: any) {
      const nowIso = new Date().toISOString();
      jobRecord.status = 'FAILED';
      jobRecord.completedAt = nowIso;
      jobRecord.durationMs = Date.now() - startTime;
      jobRecord.errors.push(err.message || 'Unknown synchronization fatal error');

      // Update provider health
      config.lastSyncAt = nowIso;
      config.lastFailedSyncAt = nowIso;
      config.healthScore = 'CRITICAL';
      config.lastErrorMessage = err.message;
      DataService.saveProviderConfig(config);

      DataService.saveSyncJob(jobRecord);
      return jobRecord;
    }
  }

  public static async syncAllProviders(): Promise<SyncJobRecord[]> {
    const configs = DataService.getProviderConfigs();
    const results: SyncJobRecord[] = [];

    for (const c of configs) {
      if (c.active) {
        const job = await this.syncProvider(c.providerId, 'MANUAL');
        results.push(job);
      }
    }
    return results;
  }
}
