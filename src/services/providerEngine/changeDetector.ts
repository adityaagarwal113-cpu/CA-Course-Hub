import { 
  Course, 
  Combo, 
  ChangeType, 
  PriceHistoryRecord, 
  AvailabilityHistoryRecord,
  CatalogueAnomalyAlert,
  ProviderIntegrationConfig
} from '../../types';
import { NormalizedItem } from './types';

export interface ProductMatchResult {
  existingCourse?: Course;
  existingCombo?: Combo;
  isMatch: boolean;
  confidenceScore: number; // 0 - 100
  matchReason: string;
  isDuplicateFlagged: boolean;
}

export interface DetectedChange {
  changeType: ChangeType;
  item: NormalizedItem;
  existingId?: string;
  priceHistory?: PriceHistoryRecord;
  availabilityHistory?: AvailabilityHistoryRecord;
  requiresPriceApproval: boolean;
  confidenceScore: number;
}

export class ChangeDetector {
  public static matchProduct(
    normalized: NormalizedItem,
    existingCourses: Course[],
    existingCombos: Combo[]
  ): ProductMatchResult {
    const { isCombo, externalProductId, providerId } = normalized;
    const proposed = isCombo ? normalized.comboData! : normalized.courseData!;

    if (isCombo) {
      // 1. Direct external ID match
      const exact = existingCombos.find(
        c => c.providerId === providerId && (c.externalProductId === externalProductId || c.comboId.includes(externalProductId.toLowerCase()))
      );
      if (exact) {
        return {
          existingCombo: exact,
          isMatch: true,
          confidenceScore: 100,
          matchReason: `Exact externalProductId match: ${externalProductId}`,
          isDuplicateFlagged: false
        };
      }

      // 2. Fuzzy match
      for (const candidate of existingCombos) {
        if (candidate.providerId !== providerId) continue;

        let score = 0;
        if (candidate.level === proposed.level) score += 25;
        if (candidate.facultyName?.toLowerCase() === proposed.facultyName?.toLowerCase()) score += 25;
        if (candidate.mode === proposed.mode) score += 15;
        if (this.calculateStringSimilarity(candidate.comboName, (proposed as any).comboName || '') > 0.8) score += 35;

        if (score >= 80) {
          return {
            existingCombo: candidate,
            isMatch: true,
            confidenceScore: score,
            matchReason: `High fuzzy similarity match (${score}%) on title, level, and faculty`,
            isDuplicateFlagged: score < 90
          };
        }
      }

      return {
        isMatch: false,
        confidenceScore: 0,
        matchReason: 'New combo package not found in catalog',
        isDuplicateFlagged: false
      };
    } else {
      // Course matching
      const exact = existingCourses.find(
        c => c.providerId === providerId && (c.externalProductId === externalProductId || c.courseId.includes(externalProductId.toLowerCase()))
      );
      if (exact) {
        return {
          existingCourse: exact,
          isMatch: true,
          confidenceScore: 100,
          matchReason: `Exact externalProductId match: ${externalProductId}`,
          isDuplicateFlagged: false
        };
      }

      // Fuzzy match
      for (const candidate of existingCourses) {
        if (candidate.providerId !== providerId) continue;

        let score = 0;
        if (candidate.level === proposed.level) score += 20;
        if (candidate.subject === (proposed as any).subject) score += 25;
        if (candidate.facultyName?.toLowerCase() === proposed.facultyName?.toLowerCase()) score += 25;
        if (candidate.mode === proposed.mode) score += 10;
        if (this.calculateStringSimilarity(candidate.courseName, (proposed as any).courseName || '') > 0.8) score += 20;

        if (score >= 75) {
          return {
            existingCourse: candidate,
            isMatch: true,
            confidenceScore: score,
            matchReason: `Fuzzy attribute match (${score}%) for ${candidate.courseName}`,
            isDuplicateFlagged: score < 85
          };
        }
      }

      return {
        isMatch: false,
        confidenceScore: 0,
        matchReason: 'New individual course record',
        isDuplicateFlagged: false
      };
    }
  }

  public static detectItemChanges(
    normalized: NormalizedItem,
    match: ProductMatchResult,
    config: ProviderIntegrationConfig
  ): DetectedChange {
    if (!match.isMatch) {
      return {
        changeType: 'NEW',
        item: normalized,
        requiresPriceApproval: false,
        confidenceScore: 100
      };
    }

    const isCombo = normalized.isCombo;
    const proposed = isCombo ? normalized.comboData! : normalized.courseData!;
    const existing = isCombo ? match.existingCombo! : match.existingCourse!;

    const oldMrp = existing.mrp || 0;
    const newMrp = proposed.mrp || 0;
    const oldPartnerPrice = existing.partnerPrice || 0;
    const newPartnerPrice = proposed.partnerPrice || 0;

    const oldAvail = existing.availability || 'Available';
    const newAvail = proposed.availability || 'Available';

    const priceChanged = oldMrp !== newMrp || oldPartnerPrice !== newPartnerPrice;
    const availChanged = oldAvail !== newAvail;

    let changeType: ChangeType = 'UNCHANGED';
    let priceHistory: PriceHistoryRecord | undefined;
    let availabilityHistory: AvailabilityHistoryRecord | undefined;

    if (priceChanged) {
      changeType = 'PRICE_CHANGED';
      const requiresApproval = config.priceChangePolicy === 'REQUIRE_APPROVAL';

      priceHistory = {
        priceChangeId: `pch_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        providerId: config.providerId,
        providerName: config.providerName,
        productId: isCombo ? match.existingCombo!.comboId : match.existingCourse!.courseId,
        productTitle: (isCombo ? (proposed as any).comboName : (proposed as any).courseName) || 'Product',
        productType: isCombo ? 'combo' : 'course',
        oldMrp,
        newMrp,
        oldPartnerPrice,
        newPartnerPrice,
        status: requiresApproval ? 'PENDING_APPROVAL' : 'APPLIED',
        source: `Sync via ${config.integrationType}`,
        changedAt: new Date().toISOString()
      };
    } else if (availChanged) {
      changeType = 'AVAILABILITY_CHANGED';
      availabilityHistory = {
        historyId: `avh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        providerId: config.providerId,
        providerName: config.providerName,
        productId: isCombo ? match.existingCombo!.comboId : match.existingCourse!.courseId,
        productTitle: (isCombo ? (proposed as any).comboName : (proposed as any).courseName) || 'Product',
        productType: isCombo ? 'combo' : 'course',
        oldAvailability: oldAvail,
        newAvailability: newAvail,
        changedAt: new Date().toISOString(),
        source: `Sync via ${config.integrationType}`
      };
    } else if (existing.attempt !== proposed.attempt) {
      changeType = 'ATTEMPT_CHANGED';
    } else if (existing.validity !== proposed.validity) {
      changeType = 'VALIDITY_CHANGED';
    }

    return {
      changeType,
      item: normalized,
      existingId: isCombo ? match.existingCombo!.comboId : match.existingCourse!.courseId,
      priceHistory,
      availabilityHistory,
      requiresPriceApproval: Boolean(priceChanged && config.priceChangePolicy === 'REQUIRE_APPROVAL'),
      confidenceScore: match.confidenceScore
    };
  }

  public static checkCatalogueSafety(
    incomingCount: number,
    existingCount: number,
    config: ProviderIntegrationConfig
  ): CatalogueAnomalyAlert | null {
    if (existingCount >= 5 && incomingCount < existingCount) {
      const droppedCount = existingCount - incomingCount;
      const dropPercent = Math.round((droppedCount / existingCount) * 100);
      const threshold = config.maxProductDisappearPercentAlert || 20;

      if (dropPercent >= threshold) {
        return {
          alertId: `alert_safety_${Date.now()}`,
          providerId: config.providerId,
          providerName: config.providerName,
          type: 'EXCESSIVE_DELETIONS',
          severity: 'CRITICAL',
          title: `Large Catalogue Change Detected (${dropPercent}% Products Missing)`,
          message: `Sync returned only ${incomingCount} products compared to ${existingCount} active products in catalogue (${dropPercent}% decrease). Auto-removal halted for safety. Admin review required.`,
          details: { incomingCount, existingCount, dropPercent, threshold },
          acknowledged: false,
          createdAt: new Date().toISOString()
        };
      }
    }
    return null;
  }

  private static calculateStringSimilarity(s1: string, s2: string): number {
    const a = s1.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim().split(/\s+/);
    const b = s2.toLowerCase().replace(/[^a-z0-9]/g, ' ').trim().split(/\s+/);
    if (!a.length || !b.length) return 0;

    let overlap = 0;
    for (const word of a) {
      if (b.includes(word)) overlap++;
    }
    return overlap / Math.max(a.length, b.length);
  }
}
