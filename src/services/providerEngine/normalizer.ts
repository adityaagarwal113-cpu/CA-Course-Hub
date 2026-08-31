import { 
  Course, 
  Combo, 
  CALevel, 
  CourseMode, 
  CourseType, 
  ProductAvailability, 
  ProviderIntegrationConfig,
  PricingRuleType
} from '../../types';
import { RawProductPayload, NormalizedItem } from './types';

export class Normalizer {
  public static normalize(
    rawItem: RawProductPayload, 
    config: ProviderIntegrationConfig
  ): NormalizedItem {
    const raw = rawItem.rawAttributes || {};
    const fieldMappings = config.fieldMappings || [];
    const termMappings = config.termMappings || [];

    // Helper to get field value through mapping or fallback key lookups
    const getMapped = (targetField: string, fallbacks: string[] = []): any => {
      const mapping = fieldMappings.find(m => m.targetField === targetField);
      if (mapping && raw[mapping.sourceField] !== undefined && raw[mapping.sourceField] !== '') {
        return raw[mapping.sourceField];
      }
      for (const f of fallbacks) {
        if (raw[f] !== undefined && raw[f] !== '') {
          return raw[f];
        }
      }
      return undefined;
    };

    // Extract title
    const title = (
      getMapped('courseName', ['course_name', 'course_title', 'product_name', 'title', 'lecture_title']) || 
      'CA Specialized Lecture Course'
    ).toString().trim();

    // Detect if this is a combo
    const isCombo = this.detectIsCombo(title, raw);

    // Normalize Level
    const rawLevel = (
      getMapped('level', ['level', 'level_name', 'level_tag', 'tier', 'ca_level', 'category']) || 
      'CA Final'
    ).toString();
    const level = this.normalizeLevel(rawLevel, termMappings);

    // Normalize Faculty
    const facultyName = (
      getMapped('facultyName', ['faculty', 'faculty_name', 'instructor', 'mentor', 'teacher']) || 
      'CA Expert Faculty'
    ).toString().trim();
    const facultyId = this.generateFacultyId(facultyName);

    // Normalize Subject
    const rawSubject = (
      getMapped('subject', ['subject', 'subject_name', 'subject_group', 'topic']) || 
      'Chartered Accountancy Module'
    ).toString().trim();
    const subject = this.normalizeSubject(rawSubject, termMappings);

    // Normalize Mode
    const rawMode = (
      getMapped('mode', ['mode', 'mode_type', 'delivery_mode', 'format', 'medium']) || 
      'Google Drive'
    ).toString();
    const mode = this.normalizeMode(rawMode, termMappings);

    // Normalize Attempt
    const attempt = (
      getMapped('attempt', ['attempt', 'target_attempt', 'target_exam', 'applicable_attempt', 'target_cycle']) || 
      'May 2026 / Nov 2026'
    ).toString();

    // Normalize Views & Validity
    const views = (
      getMapped('views', ['views', 'views_limit', 'views_allowed', 'view_count', 'access_views']) || 
      '1.5 Views'
    ).toString();
    const validity = (
      getMapped('validity', ['validity', 'validity_span', 'validity_period', 'validity_text', 'access_validity']) || 
      '12 Months'
    ).toString();

    // Price Calculations
    const rawMrp = Number(getMapped('mrp', ['mrp', 'list_price', 'mrp_inr', 'list_mrp', 'regular_price'])) || 12000;
    const rawPartnerPrice = Number(getMapped('partnerPrice', ['partnerPrice', 'partner_price', 'wholesale_price', 'selling_price_inr', 'discount_price', 'price'])) || 0;

    const { mrp, partnerPrice, discountAmount, discountPercentage } = this.calculatePricing(
      rawMrp,
      rawPartnerPrice,
      config.pricingRule,
      config.pricingRuleValue
    );

    // Availability
    const rawAvail = getMapped('availability', ['availability', 'stock_status', 'in_stock', 'status']);
    const availability = this.normalizeAvailability(rawAvail);

    // Images & Links
    const rawImage = getMapped('imageUrl', ['imageUrl', 'image_url', 'banner_image', 'cover_image', 'image']);
    const imageUrl = rawImage && rawImage.startsWith('http') 
      ? rawImage 
      : 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=80';

    const providerCourseUrl = getMapped('providerCourseUrl', ['providerCourseUrl', 'course_url', 'product_url', 'deep_link', 'link']) || rawItem.sourceUrl;

    const booksIncluded = getMapped('booksIncluded', ['booksIncluded', 'books', 'study_material', 'included_books']) || 'Standard Hardcopy Book Kit';

    const courseType: CourseType = this.detectCourseType(title, raw);
    const description = getMapped('description', ['description', 'short_description', 'overview']) || 
      `Comprehensive CA lecture package by ${facultyName} for ${level} students. Includes updated study materials and exam question coverage.`;

    const now = new Date().toISOString();

    if (isCombo) {
      const comboSubjects = this.extractComboSubjects(rawSubject, title);
      const comboId = `combo-${config.providerId.replace('prov_', '')}-${rawItem.externalProductId.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

      const comboData: Partial<Combo> = {
        comboId,
        providerId: config.providerId,
        providerName: config.providerName,
        externalProductId: rawItem.externalProductId,
        sourceType: rawItem.sourceType,
        lastSyncedAt: now,
        facultyId,
        facultyName,
        comboName: title,
        level,
        includedCourses: [`${title} - Part A`, `${title} - Part B`],
        subjects: comboSubjects,
        mode,
        attempt,
        views,
        validity,
        mrp,
        partnerPrice,
        discountAmount,
        discountPercentage,
        description,
        imageUrl,
        providerComboUrl: providerCourseUrl,
        active: availability === 'Available',
        featured: false,
        booksIncluded,
        language: 'Hindi + English (Hinglish)',
        availability,
        createdAt: now,
        updatedAt: now
      };

      return {
        isCombo: true,
        externalProductId: rawItem.externalProductId,
        providerId: config.providerId,
        comboData,
        rawRecord: rawItem
      };
    } else {
      const courseId = `course-${config.providerId.replace('prov_', '')}-${rawItem.externalProductId.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

      const courseData: Partial<Course> = {
        courseId,
        providerId: config.providerId,
        providerName: config.providerName,
        externalProductId: rawItem.externalProductId,
        sourceType: rawItem.sourceType,
        lastSyncedAt: now,
        subject,
        facultyId,
        facultyName,
        courseName: title,
        level,
        mode,
        attempt,
        views,
        validity,
        mrp,
        partnerPrice,
        discountAmount,
        discountPercentage,
        courseType,
        description,
        imageUrl,
        providerCourseUrl,
        active: availability === 'Available',
        featured: false,
        booksIncluded,
        language: 'Hindi + English (Hinglish)',
        availability,
        createdAt: now,
        updatedAt: now
      };

      return {
        isCombo: false,
        externalProductId: rawItem.externalProductId,
        providerId: config.providerId,
        courseData,
        rawRecord: rawItem
      };
    }
  }

  private static calculatePricing(
    mrp: number,
    providerWholesalePrice: number,
    pricingRule: PricingRuleType,
    ruleValue: number
  ): { mrp: number; partnerPrice: number; discountAmount: number; discountPercentage: number } {
    let partnerPrice = mrp;

    switch (pricingRule) {
      case 'PROVIDER_PRICE_MINUS_PERCENTAGE':
        const discountPct = (ruleValue > 0 && ruleValue < 100) ? ruleValue : 15;
        partnerPrice = Math.round(mrp * (1 - discountPct / 100));
        break;

      case 'PROVIDER_PRICE_MINUS_FIXED':
        const fixedCut = ruleValue > 0 ? ruleValue : 2000;
        partnerPrice = Math.max(1000, mrp - fixedCut);
        break;

      case 'FIXED_PARTNER_PRICE':
        partnerPrice = ruleValue > 0 ? ruleValue : mrp * 0.8;
        break;

      case 'PROVIDER_PROVIDED_PARTNER_PRICE':
        partnerPrice = (providerWholesalePrice > 0 && providerWholesalePrice <= mrp) 
          ? providerWholesalePrice 
          : Math.round(mrp * 0.8);
        break;

      case 'MANUAL':
      default:
        partnerPrice = providerWholesalePrice > 0 ? providerWholesalePrice : Math.round(mrp * 0.8);
        break;
    }

    // Safety constraints
    if (partnerPrice > mrp) {
      partnerPrice = mrp;
    }
    if (partnerPrice < 0) {
      partnerPrice = 0;
    }

    const discountAmount = Math.max(0, mrp - partnerPrice);
    const discountPercentage = mrp > 0 ? Math.round((discountAmount / mrp) * 100) : 0;

    return {
      mrp,
      partnerPrice,
      discountAmount,
      discountPercentage
    };
  }

  private static detectIsCombo(title: string, raw: Record<string, any>): boolean {
    const t = title.toLowerCase();
    if (raw.is_combo || raw.isCombo || raw.type === 'COMBO' || raw.courseType === 'Combo') {
      return true;
    }
    if (
      t.includes('combo') || 
      t.includes('group 1') || 
      t.includes('group 2') || 
      t.includes('both groups') || 
      t.includes('all 4 subjects') || 
      t.includes('pack') ||
      t.includes('bundle')
    ) {
      return true;
    }
    return false;
  }

  private static detectCourseType(title: string, raw: Record<string, any>): CourseType {
    const t = `${title} ${raw.course_type || ''} ${raw.type || ''}`.toLowerCase();
    if (t.includes('fastrack') || t.includes('fast track') || t.includes('fast-track')) return 'Fastrack';
    if (t.includes('booster') || t.includes('exam booster')) return 'Exam Booster';
    if (t.includes('revision') || t.includes('marathon')) return 'Revision';
    if (t.includes('question bank') || t.includes('compiler') || t.includes('scanner')) return 'Question Bank';
    return 'Regular';
  }

  private static normalizeLevel(rawLevel: string, termMappings: any[]): CALevel {
    const customMatch = termMappings.find(
      t => t.category === 'level' && t.externalTerm.toLowerCase() === rawLevel.toLowerCase()
    );
    if (customMatch) return customMatch.normalizedTerm as CALevel;

    const l = rawLevel.toLowerCase();
    if (l.includes('final')) return 'CA Final';
    if (l.includes('inter') || l.includes('intermediate') || l.includes('ipcc')) return 'CA Intermediate';
    if (l.includes('foundation') || l.includes('cpt') || l.includes('found')) return 'CA Foundation';
    return 'CA Final';
  }

  private static normalizeMode(rawMode: string, termMappings: any[]): CourseMode {
    const customMatch = termMappings.find(
      t => t.category === 'mode' && t.externalTerm.toLowerCase() === rawMode.toLowerCase()
    );
    if (customMatch) return customMatch.normalizedTerm as CourseMode;

    const m = rawMode.toLowerCase();
    if (m.includes('pen drive') || m.includes('pendrive') || m.includes('pd')) return 'Pen Drive';
    if (m.includes('app') || m.includes('mobile') || m.includes('android') || m.includes('ios')) return 'Mobile App';
    if (m.includes('live') || m.includes('stream')) return 'Live Stream';
    if (m.includes('face') || m.includes('offline') || m.includes('classroom')) return 'Face to Face';
    return 'Google Drive';
  }

  private static normalizeSubject(rawSubject: string, termMappings: any[]): string {
    const customMatch = termMappings.find(
      t => t.category === 'subject' && t.externalTerm.toLowerCase() === rawSubject.toLowerCase()
    );
    if (customMatch) return customMatch.normalizedTerm;

    const s = rawSubject.toLowerCase();
    if (s.includes('fr') || s.includes('financial report')) return 'Financial Reporting (FR)';
    if (s.includes('afm') || s.includes('sfm') || s.includes('financial manage')) return 'Advanced Financial Management (AFM)';
    if (s.includes('audit') || s.includes('ethics')) return 'Advanced Auditing & Professional Ethics (Audit)';
    if (s.includes('dt') || s.includes('direct tax') || s.includes('international tax')) return 'Direct Tax Laws & International Taxation (DT)';
    if (s.includes('idt') || s.includes('indirect tax') || s.includes('gst') || s.includes('customs')) return 'Indirect Tax Laws (GST & Customs)';
    if (s.includes('law') || s.includes('corporate')) return 'Corporate & Economic Laws';
    if (s.includes('cost') || s.includes('scmpe')) return 'Strategic Cost & Performance Evaluation';
    return rawSubject || 'CA Curriculum Subject';
  }

  private static normalizeAvailability(rawAvail: any): ProductAvailability {
    if (rawAvail === false || rawAvail === 'false' || rawAvail === 'out_of_stock' || rawAvail === 'Out of Stock') {
      return 'Out of Stock';
    }
    if (rawAvail === 'temp_unavailable' || rawAvail === 'Temporarily Unavailable') {
      return 'Temporarily Unavailable';
    }
    if (rawAvail === 'coming_soon' || rawAvail === 'Coming Soon') {
      return 'Coming Soon';
    }
    return 'Available';
  }

  private static extractComboSubjects(rawSubject: string, title: string): string[] {
    const combined = `${rawSubject} ${title}`;
    const subjects: string[] = [];

    if (/fr|financial report/i.test(combined)) subjects.push('Financial Reporting (FR)');
    if (/afm|sfm|financial manage/i.test(combined)) subjects.push('Advanced Financial Management (AFM)');
    if (/audit/i.test(combined)) subjects.push('Advanced Auditing & Professional Ethics (Audit)');
    if (/dt|direct tax/i.test(combined)) subjects.push('Direct Tax Laws & International Taxation (DT)');
    if (/idt|gst|custom/i.test(combined)) subjects.push('Indirect Tax Laws (GST & Customs)');
    if (/law/i.test(combined)) subjects.push('Corporate & Economic Laws');
    if (/accounting|accounts/i.test(combined)) subjects.push('Advanced Accounting');
    if (/taxation|income tax/i.test(combined)) subjects.push('Taxation (Income Tax + GST)');

    return subjects.length > 0 ? subjects : ['Subject 1', 'Subject 2'];
  }

  private static generateFacultyId(name: string): string {
    const clean = name.toLowerCase().replace(/ca\s+/g, '').replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
    return `fac_${clean || 'mentor'}`;
  }
}
