import { 
  Course, 
  Combo, 
  Faculty, 
  Provider, 
  Order, 
  OrderStatus, 
  StudentCheckoutInfo, 
  CartItem, 
  OrderItem, 
  CALevel,
  OrderTimelineEntry,
  ItemFulfillmentStatus,
  ActivationStatus,
  RefundStatus,
  ActivatedCourse,
  Coupon,
  CourseReview,
  ReferralRecord,
  ProductAlert,
  WishlistItem,
  RecentlyViewedItem,
  MarketplaceSettings,
  ProviderIntegrationConfig,
  ProviderRawDataRecord,
  SyncJobRecord,
  PriceHistoryRecord,
  AvailabilityHistoryRecord,
  CatalogueAnomalyAlert,
  StagingProduct,
  ProviderOrderForwardingRecord,
  Announcement,
  MarketplaceCategory,
  SubjectConfig,
  HeroBannerConfig,
  UpdateItem,
  ResourceArticle,
  TrustPoint,
  HowItWorksStep,
  StudentTestimonial,
  FaqItem,
  FaqCategory,
  PromoOffer,
  NewsletterSubscriber,
  LegalPageContent,
  HomepageSectionConfig,
  MediaItem,
  SeoConfig,
  AnalyticsEvent,
  AdminUser,
  AdminRole,
  SupportTicket,
  TicketMessage,
  TicketCategory,
  TicketStatus,
  TicketPriority,
  RefundRequest,
  DetailedRefundStatus,
  ProviderSettlementRecord,
  BannerItem,
  NavigationConfig,
  NavigationItem
} from '../types';
import { 
  SEED_COURSES, 
  SEED_COMBOS, 
  SEED_FACULTIES, 
  SEED_PROVIDERS, 
  SEED_ORDERS,
  SEED_COUPONS,
  SEED_REVIEWS,
  SEED_REFERRALS,
  DEFAULT_MARKETPLACE_SETTINGS,
  SEED_ANNOUNCEMENTS,
  SEED_CATEGORIES,
  SEED_SUBJECTS,
  SEED_HERO_BANNER,
  SEED_UPDATES,
  SEED_RESOURCES,
  SEED_TRUST_POINTS,
  SEED_HOW_IT_WORKS,
  SEED_TESTIMONIALS,
  SEED_FAQS,
  SEED_PROMO_OFFERS,
  SEED_LEGAL_PAGES,
  SEED_HOMEPAGE_SECTIONS,
  SEED_SEO_CONFIGS,
  SEED_SUPPORT_TICKETS,
  SEED_REFUND_REQUESTS,
  SEED_ADMIN_USERS,
  SEED_PROVIDER_SETTLEMENTS,
  SEED_BANNERS,
  SEED_NAVIGATION_CONFIG
} from '../data/seedData';
import { DEFAULT_PROVIDER_CONFIGS } from './providerEngine/defaultConfigs';
import { NotificationService } from './notificationService';
import { AuditService } from './auditService';
import { calculateExpiryDate, isCourseExpired } from '../utils/validityHelper';

const STORAGE_KEYS = {
  COURSES: 'ca_hub_courses_v1',
  COMBOS: 'ca_hub_combos_v1',
  FACULTIES: 'ca_hub_faculties_v1',
  PROVIDERS: 'ca_hub_providers_v1',
  ORDERS: 'ca_hub_orders_v1',
  COUPONS: 'ca_hub_coupons_v1',
  REVIEWS: 'ca_hub_reviews_v1',
  REFERRALS: 'ca_hub_referrals_v1',
  ALERTS: 'ca_hub_alerts_v1',
  WISHLISTS: 'ca_hub_wishlists_v1',
  RECENTLY_VIEWED: 'ca_hub_recently_viewed_v1',
  SETTINGS: 'ca_hub_settings_v1',
  COMPARE: 'ca_hub_compare_v1',
  IS_DEMO: 'ca_hub_is_demo_mode',
  PROVIDER_CONFIGS: 'ca_hub_provider_configs_v1',
  RAW_RECORDS: 'ca_hub_raw_records_v1',
  SYNC_JOBS: 'ca_hub_sync_jobs_v1',
  PRICE_HISTORY: 'ca_hub_price_history_v1',
  AVAILABILITY_HISTORY: 'ca_hub_availability_history_v1',
  ANOMALY_ALERTS: 'ca_hub_anomaly_alerts_v1',
  STAGING_PRODUCTS: 'ca_hub_staging_products_v1',
  FORWARDING_RECORDS: 'ca_hub_forwarding_records_v1',
  ANNOUNCEMENTS: 'ca_hub_announcements_v1',
  CATEGORIES: 'ca_hub_categories_v1',
  SUBJECTS: 'ca_hub_subjects_v1',
  HERO_BANNER: 'ca_hub_hero_banner_v1',
  UPDATES: 'ca_hub_updates_v1',
  RESOURCES: 'ca_hub_resources_v1',
  TRUST_POINTS: 'ca_hub_trust_points_v1',
  HOW_IT_WORKS: 'ca_hub_how_it_works_v1',
  TESTIMONIALS: 'ca_hub_testimonials_v1',
  FAQS: 'ca_hub_faqs_v1',
  PROMO_OFFERS: 'ca_hub_promo_offers_v1',
  NEWSLETTER: 'ca_hub_newsletter_v1',
  LEGAL_PAGES: 'ca_hub_legal_pages_v1',
  HOMEPAGE_SECTIONS: 'ca_hub_homepage_sections_v1',
  SEO_CONFIGS: 'ca_hub_seo_configs_v1',
  MEDIA_ITEMS: 'ca_hub_media_items_v1',
  ANALYTICS_EVENTS: 'ca_hub_analytics_events_v1',
  TICKETS: 'ca_hub_support_tickets_v1',
  REFUNDS: 'ca_hub_refund_requests_v1',
  ADMIN_USERS: 'ca_hub_admin_users_v1',
  PROVIDER_SETTLEMENTS: 'ca_hub_provider_settlements_v1',
  BANNERS: 'ca_hub_banners_v1',
  NAVIGATION_CONFIG: 'ca_hub_navigation_config_v1'
};

type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notifyListeners() {
  listeners.forEach(fn => fn());
}

export function subscribeToData(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// Local Storage Helpers
function loadStorage<T>(key: string, defaultData: T): T {
  if (typeof window === 'undefined') return defaultData;
  try {
    const item = localStorage.getItem(key);
    if (!item) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return JSON.parse(item) as T;
  } catch (e) {
    console.error(`Error loading storage for key ${key}:`, e);
    return defaultData;
  }
}

function saveStorage<T>(key: string, data: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
    notifyListeners();
  } catch (e) {
    console.error(`Error saving storage for key ${key}:`, e);
  }
}

const getStored = loadStorage;
const setStored = saveStorage;

// Helper to generate default timeline for seed orders
function ensureOrderTimeline(order: Order): Order {
  if (order.timeline && order.timeline.length > 0) return order;

  const now = order.createdAt || new Date().toISOString();
  const timeline: OrderTimelineEntry[] = [
    {
      timelineId: `tl_${order.orderId}_1`,
      orderId: order.orderId,
      status: 'PAYMENT_SUCCESSFUL',
      title: 'Payment Successful',
      message: `Payment of ₹${order.totalPartnerPrice?.toLocaleString('en-IN')} verified.`,
      changedBy: 'system',
      actorName: 'Razorpay Payment Gateway',
      changedAt: now,
    },
    {
      timelineId: `tl_${order.orderId}_2`,
      orderId: order.orderId,
      status: 'ORDER_CONFIRMED',
      title: 'Order Confirmed',
      message: 'System accepted order batch into fulfillment queue.',
      changedBy: 'system',
      actorName: 'Automated Order Engine',
      changedAt: new Date(new Date(now).getTime() + 60000).toISOString(),
    },
  ];

  if (order.status === 'Dispatched' || order.status === 'Key Sent' || order.status === 'COURSE_ACTIVATED' || order.status === 'COMPLETED') {
    timeline.push({
      timelineId: `tl_${order.orderId}_3`,
      orderId: order.orderId,
      status: 'SENT_TO_PROVIDER',
      title: 'Sent to Provider',
      message: 'Forwarded to authorized faculty partner for batch license issuance and courier booking.',
      changedBy: 'admin',
      actorName: 'Aditya (Admin Operations)',
      changedAt: new Date(new Date(now).getTime() + 300000).toISOString(),
    });
  }

  if (order.status === 'COURSE_ACTIVATED' || order.status === 'COMPLETED' || order.status === 'Key Sent') {
    timeline.push({
      timelineId: `tl_${order.orderId}_4`,
      orderId: order.orderId,
      status: 'COURSE_ACTIVATED',
      title: 'Course Activated',
      message: 'Lecture player access link generated and verified with student credentials.',
      changedBy: 'provider',
      actorName: 'Aldine / VSmart Fulfillment Sync',
      changedAt: new Date(new Date(now).getTime() + 600000).toISOString(),
    });
  }

  return {
    ...order,
    timeline,
  };
}

// Data Service API
export const DataService = {
  // COURSES
  getCourses(): Course[] {
    return loadStorage<Course[]>(STORAGE_KEYS.COURSES, SEED_COURSES);
  },

  getCourseById(courseId: string): Course | undefined {
    const courses = this.getCourses();
    return courses.find(c => c.courseId === courseId);
  },

  getCoursesByLevel(level: CALevel): Course[] {
    return this.getCourses().filter(c => c.level === level && c.active);
  },

  getTopDiscountedCourses(): Course[] {
    return this.getCourses()
      .filter(c => c.active)
      .sort((a, b) => b.discountPercentage - a.discountPercentage);
  },

  addCourse(course: Partial<Course> & { courseName: string; level: CALevel; mrp: number; partnerPrice: number }): Course {
    return this.saveCourse({ ...course, courseId: undefined });
  },

  updateCourse(courseId: string, course: Partial<Course>): Course {
    return this.saveCourse({ ...course, courseId } as any);
  },

  saveCourse(course: Partial<Course> & { courseName: string; level: CALevel; mrp: number; partnerPrice: number }): Course {
    const courses = this.getCourses();
    const isNew = !course.courseId;
    const now = new Date().toISOString();

    const discountAmount = Math.max(0, course.mrp - course.partnerPrice);
    const discountPercentage = course.mrp > 0 ? Math.round((discountAmount / course.mrp) * 100) : 0;

    let updatedCourse: Course;

    if (isNew) {
      updatedCourse = {
        courseId: `crs_${Date.now()}`,
        providerId: course.providerId || 'prov_vsmart',
        providerName: course.providerName || 'Partner Academy',
        subject: course.subject || 'Financial Reporting',
        facultyId: course.facultyId || 'fac_praveen_sharma',
        facultyName: course.facultyName || 'CA Faculty',
        courseName: course.courseName,
        level: course.level,
        mode: course.mode || 'Google Drive',
        attempt: course.attempt || 'May 2026 / Nov 2026',
        views: course.views || '1.8 Views',
        validity: course.validity || '12 Months',
        mrp: course.mrp,
        partnerPrice: course.partnerPrice,
        discountAmount,
        discountPercentage,
        courseType: course.courseType || 'Regular',
        description: course.description || 'Comprehensive CA batch with detailed conceptual coverage and exam compendium.',
        imageUrl: course.imageUrl || 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
        providerCourseUrl: course.providerCourseUrl || '',
        active: course.active ?? true,
        featured: course.featured ?? false,
        booksIncluded: course.booksIncluded || 'Hardcopy Study Material (Set of Books)',
        language: course.language || 'Hinglish',
        totalHours: course.totalHours || 180,
        createdAt: now,
        updatedAt: now,
      };
      courses.unshift(updatedCourse);
    } else {
      const index = courses.findIndex(c => c.courseId === course.courseId);
      if (index === -1) throw new Error('Course not found');
      updatedCourse = {
        ...courses[index],
        ...course,
        discountAmount,
        discountPercentage,
        updatedAt: now,
      };
      courses[index] = updatedCourse;
    }

    saveStorage(STORAGE_KEYS.COURSES, courses);
    return updatedCourse;
  },

  deleteCourse(courseId: string): void {
    const courses = this.getCourses().filter(c => c.courseId !== courseId);
    saveStorage(STORAGE_KEYS.COURSES, courses);
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: 'COURSE_DELETED',
      entityType: 'COURSE',
      entityId: courseId,
      details: `Course ${courseId} was deleted from the catalogue`
    });
  },

  duplicateCourse(courseId: string): Course | null {
    const course = this.getCourseById(courseId);
    if (!course) return null;
    const now = new Date().toISOString();
    const duplicated: Course = {
      ...course,
      courseId: `crs_${Date.now()}`,
      courseName: `${course.courseName} (Copy)`,
      createdAt: now,
      updatedAt: now,
    };
    const courses = this.getCourses();
    courses.unshift(duplicated);
    saveStorage(STORAGE_KEYS.COURSES, courses);
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: 'COURSE_DUPLICATED',
      entityType: 'COURSE',
      entityId: duplicated.courseId,
      details: `Duplicated course from ${courseId} as ${duplicated.courseId} (${duplicated.courseName})`
    });
    return duplicated;
  },

  bulkUpdateCourses(courseIds: string[], updates: Partial<Course>): void {
    const courses = this.getCourses();
    const now = new Date().toISOString();
    const updatedList = courses.map(c => {
      if (courseIds.includes(c.courseId)) {
        return {
          ...c,
          ...updates,
          updatedAt: now,
        };
      }
      return c;
    });
    saveStorage(STORAGE_KEYS.COURSES, updatedList);
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: 'COURSE_BULK_UPDATED',
      entityType: 'COURSE',
      entityId: courseIds.join(','),
      details: `Bulk updated ${courseIds.length} courses with: ${JSON.stringify(updates)}`
    });
  },

  archiveCourse(courseId: string): void {
    this.updateCourse(courseId, { 
      active: false, 
      availability: 'Temporarily Unavailable' 
    });
    AuditService.logAudit({
      actorId: 'admin_1',
      actorName: 'Administrator',
      actorRole: 'SUPER_ADMIN',
      action: 'COURSE_ARCHIVED',
      entityType: 'COURSE',
      entityId: courseId,
      details: `Course ${courseId} was archived / marked inactive`
    });
  },

  // COMBOS
  getCombos(): Combo[] {
    return loadStorage<Combo[]>(STORAGE_KEYS.COMBOS, SEED_COMBOS);
  },

  getComboById(comboId: string): Combo | undefined {
    const combos = this.getCombos();
    return combos.find(c => c.comboId === comboId);
  },

  getFeaturedCombos(): Combo[] {
    return this.getCombos().filter(c => c.featured && c.active);
  },

  addCombo(combo: Partial<Combo> & { comboName: string; level: CALevel; mrp: number; partnerPrice: number }): Combo {
    return this.saveCombo({ ...combo, comboId: undefined });
  },

  updateCombo(comboId: string, combo: Partial<Combo>): Combo {
    return this.saveCombo({ ...combo, comboId } as any);
  },

  saveCombo(combo: Partial<Combo> & { comboName: string; level: CALevel; mrp: number; partnerPrice: number }): Combo {
    const combos = this.getCombos();
    const isNew = !combo.comboId;
    const now = new Date().toISOString();

    const discountAmount = Math.max(0, combo.mrp - combo.partnerPrice);
    const discountPercentage = combo.mrp > 0 ? Math.round((discountAmount / combo.mrp) * 100) : 0;

    let updatedCombo: Combo;

    if (isNew) {
      updatedCombo = {
        comboId: `cmb_${Date.now()}`,
        providerId: combo.providerId || 'prov_aldine',
        providerName: combo.providerName || 'Partner Syndicate',
        facultyId: combo.facultyId || 'fac_praveen_sharma',
        facultyName: combo.facultyName || 'Leading Faculty Panel',
        comboName: combo.comboName,
        level: combo.level,
        includedCourses: combo.includedCourses || ['Subject 1', 'Subject 2'],
        subjects: combo.subjects || ['Financial Reporting', 'Audit'],
        mode: combo.mode || 'Google Drive',
        attempt: combo.attempt || 'May 2026 / Nov 2026',
        views: combo.views || '1.8 Views',
        validity: combo.validity || '12 Months',
        mrp: combo.mrp,
        partnerPrice: combo.partnerPrice,
        discountAmount,
        discountPercentage,
        description: combo.description || 'Exclusive multi-subject partner combo package.',
        imageUrl: combo.imageUrl || 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=80',
        providerComboUrl: combo.providerComboUrl || '',
        active: combo.active ?? true,
        featured: combo.featured ?? false,
        booksIncluded: combo.booksIncluded || 'Complete Multi-Volume Textbook Library',
        language: combo.language || 'Hinglish',
        createdAt: now,
        updatedAt: now,
      };
      combos.unshift(updatedCombo);
    } else {
      const index = combos.findIndex(c => c.comboId === combo.comboId);
      if (index === -1) throw new Error('Combo not found');
      updatedCombo = {
        ...combos[index],
        ...combo,
        discountAmount,
        discountPercentage,
        updatedAt: now,
      };
      combos[index] = updatedCombo;
    }

    saveStorage(STORAGE_KEYS.COMBOS, combos);
    return updatedCombo;
  },

  deleteCombo(comboId: string): void {
    const combos = this.getCombos().filter(c => c.comboId !== comboId);
    saveStorage(STORAGE_KEYS.COMBOS, combos);
  },

  // FACULTIES
  getFaculties(): Faculty[] {
    return loadStorage<Faculty[]>(STORAGE_KEYS.FACULTIES, SEED_FACULTIES);
  },

  getFacultyById(facultyId: string): Faculty | undefined {
    return this.getFaculties().find(f => f.facultyId === facultyId);
  },

  addFaculty(faculty: Partial<Faculty> & { facultyName: string }): Faculty {
    return this.saveFaculty({ ...faculty, facultyId: undefined });
  },

  updateFaculty(facultyId: string, faculty: Partial<Faculty>): Faculty {
    return this.saveFaculty({ ...faculty, facultyId } as any);
  },

  saveFaculty(faculty: Partial<Faculty> & { facultyName: string }): Faculty {
    const faculties = this.getFaculties();
    const isNew = !faculty.facultyId;
    const now = new Date().toISOString();

    let updatedFaculty: Faculty;

    if (isNew) {
      updatedFaculty = {
        facultyId: `fac_${Date.now()}`,
        facultyName: faculty.facultyName,
        providerId: faculty.providerId || 'prov_vsmart',
        providerName: faculty.providerName || 'Partner Academy',
        subjects: faculty.subjects || ['Chartered Accountancy'],
        levels: faculty.levels || ['CA Final'],
        imageUrl: faculty.imageUrl || 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
        description: faculty.description || 'Experienced CA mentor and educator.',
        active: faculty.active ?? true,
        experience: faculty.experience || '8+ Years',
        designation: faculty.designation || 'FCA / Senior Mentor',
        popularCoursesCount: faculty.popularCoursesCount || 2,
        createdAt: now,
        updatedAt: now,
      };
      faculties.unshift(updatedFaculty);
    } else {
      const index = faculties.findIndex(f => f.facultyId === faculty.facultyId);
      if (index === -1) throw new Error('Faculty not found');
      updatedFaculty = {
        ...faculties[index],
        ...faculty,
        updatedAt: now,
      };
      faculties[index] = updatedFaculty;
    }

    saveStorage(STORAGE_KEYS.FACULTIES, faculties);
    return updatedFaculty;
  },

  deleteFaculty(facultyId: string): void {
    const faculties = this.getFaculties().filter(f => f.facultyId !== facultyId);
    saveStorage(STORAGE_KEYS.FACULTIES, faculties);
  },

  // PROVIDERS
  getProviders(): Provider[] {
    return loadStorage<Provider[]>(STORAGE_KEYS.PROVIDERS, SEED_PROVIDERS);
  },

  getProviderById(providerId: string): Provider | undefined {
    return this.getProviders().find(p => p.providerId === providerId);
  },

  addProvider(provider: Partial<Provider> & { providerName: string }): Provider {
    return this.saveProvider({ ...provider, providerId: undefined });
  },

  updateProvider(providerId: string, provider: Partial<Provider>): Provider {
    return this.saveProvider({ ...provider, providerId } as any);
  },

  saveProvider(provider: Partial<Provider> & { providerName: string }): Provider {
    const providers = this.getProviders();
    const isNew = !provider.providerId;
    const now = new Date().toISOString();

    let updatedProvider: Provider;

    if (isNew) {
      updatedProvider = {
        providerId: `prov_${Date.now()}`,
        providerName: provider.providerName,
        websiteUrl: provider.websiteUrl || 'https://example.com',
        contactName: provider.contactName || 'Partner Admin',
        contactEmail: provider.contactEmail || 'partner@example.com',
        contactPhone: provider.contactPhone || '+91 99999 99999',
        integrationType: provider.integrationType || 'Manual',
        orderProcess: provider.orderProcess || 'Email dispatch sync.',
        activationProcess: provider.activationProcess || 'Software serial key sent to student email.',
        active: provider.active ?? true,
        logoUrl: provider.logoUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80',
        description: provider.description || 'Authorized partner education institution.',
        rating: provider.rating || 4.8,
        createdAt: now,
        updatedAt: now,
      };
      providers.unshift(updatedProvider);
    } else {
      const index = providers.findIndex(p => p.providerId === provider.providerId);
      if (index === -1) throw new Error('Provider not found');
      updatedProvider = {
        ...providers[index],
        ...provider,
        updatedAt: now,
      };
      providers[index] = updatedProvider;
    }

    saveStorage(STORAGE_KEYS.PROVIDERS, providers);
    return updatedProvider;
  },

  deleteProvider(providerId: string): void {
    const providers = this.getProviders().filter(p => p.providerId !== providerId);
    saveStorage(STORAGE_KEYS.PROVIDERS, providers);
  },

  // ORDERS & LIFECYCLE
  getOrders(): Order[] {
    const rawOrders = loadStorage<Order[]>(STORAGE_KEYS.ORDERS, SEED_ORDERS);
    return rawOrders.map(o => {
      const order = ensureOrderTimeline(o);
      const items = (order.items || []).map(it => ({
        ...it,
        productId: it.productId || it.itemId,
        providerId: it.providerId || 'prov_vsmart',
        fulfillmentStatus: it.fulfillmentStatus || (
          order.status === 'COURSE_ACTIVATED' || order.status === 'COMPLETED' ? 'ACTIVATED' :
          order.status === 'SENT_TO_PROVIDER' ? 'SENT_TO_PROVIDER' :
          order.status === 'PROCESSING' ? 'PROCESSING' : 'PENDING'
        ),
        activationStatus: it.activationStatus || (
          order.status === 'COURSE_ACTIVATED' || order.status === 'COMPLETED' ? 'ACTIVE' : 'PENDING'
        ),
      }));

      return {
        ...order,
        items,
        orderStatus: order.orderStatus || order.status || 'ORDER_CONFIRMED',
        refundStatus: order.refundStatus || 'NOT_REQUESTED',
        studentInfo: order.studentInfo || {
          fullName: order.studentName || 'Student',
          email: order.studentEmail || 'student@example.com',
          mobile: order.studentMobile || '+91 98765 43210',
          attempt: 'May 2026'
        },
        shippingAddress: order.shippingAddress || {
          address: order.checkoutInfo?.shippingAddress || '104, Blue Ridge Towers',
          landmark: order.checkoutInfo?.landmark || 'Near Metro',
          city: order.checkoutInfo?.city || 'Pune',
          state: order.checkoutInfo?.state || 'Maharashtra',
          country: order.checkoutInfo?.country || 'India',
          pinCode: order.checkoutInfo?.pinCode || '411057'
        }
      };
    });
  },

  getOrderById(orderId: string): Order | undefined {
    const cleanId = orderId.trim().toUpperCase();
    return this.getOrders().find(o => o.orderId.toUpperCase() === cleanId);
  },

  getOrdersByStudent(studentEmail: string, userId?: string): Order[] {
    return this.getOrders().filter(
      o => (studentEmail && o.studentEmail.toLowerCase() === studentEmail.toLowerCase()) || 
           (userId && o.userId === userId) || 
           (userId && o.studentId === userId) ||
           o.studentId === 'std_demo_1'
    );
  },

  getOrdersByProvider(providerId: string): Order[] {
    return this.getOrders().filter(o => 
      o.items.some(item => item.providerId === providerId)
    );
  },

  // Trusted server-side calculation from canonical database
  validateAndCalculateCart(items: CartItem[]): {
    validatedItems: OrderItem[];
    subtotalMRP: number;
    totalDiscount: number;
    payableAmount: number;
  } {
    const courses = this.getCourses();
    const combos = this.getCombos();

    let subtotalMRP = 0;
    let payableAmount = 0;

    const validatedItems: OrderItem[] = items.map(c => {
      let authoritativeMrp = c.mrp;
      let authoritativePartnerPrice = c.partnerPrice;
      let title = '';
      let subject = '';
      let facultyId = '';
      let facultyName = '';
      let providerId = 'prov_vsmart';
      let providerName = 'VSmart Academy';
      let level = c.item.level;
      let mode = c.selectedMode || c.item.mode;
      let attempt = c.selectedAttempt || c.item.attempt;
      let views = c.selectedViews || c.item.views;
      let validity = c.selectedValidity || c.item.validity;
      let subjectsList: string[] = [];

      if (c.itemType === 'course') {
        const found = courses.find(course => course.courseId === (c.item as Course).courseId);
        if (found) {
          authoritativeMrp = found.mrp;
          authoritativePartnerPrice = found.partnerPrice;
          title = found.courseName;
          subject = found.subject;
          facultyId = found.facultyId;
          facultyName = found.facultyName;
          providerId = found.providerId || 'prov_vsmart';
          providerName = found.providerName || 'Authorized Partner';
          level = found.level;
        } else {
          title = (c.item as Course).courseName;
          subject = (c.item as Course).subject;
          facultyName = c.item.facultyName;
        }
      } else {
        const found = combos.find(combo => combo.comboId === (c.item as Combo).comboId);
        if (found) {
          authoritativeMrp = found.mrp;
          authoritativePartnerPrice = found.partnerPrice;
          title = found.comboName;
          subject = found.subjects.join(', ');
          subjectsList = found.subjects;
          facultyId = found.facultyId;
          facultyName = found.facultyName;
          providerId = found.providerId || 'prov_vsmart';
          providerName = found.providerName || 'Authorized Partner';
          level = found.level;
        } else {
          title = (c.item as Combo).comboName;
          subject = (c.item as Combo).subjects?.join(', ') || 'CA Combo Package';
          subjectsList = (c.item as Combo).subjects || [];
          facultyName = c.item.facultyName;
        }
      }

      const discount = Math.max(0, authoritativeMrp - authoritativePartnerPrice);
      subtotalMRP += authoritativeMrp;
      payableAmount += authoritativePartnerPrice;

      return {
        itemId: c.itemType === 'course' ? (c.item as Course).courseId : (c.item as Combo).comboId,
        productId: c.itemType === 'course' ? (c.item as Course).courseId : (c.item as Combo).comboId,
        itemType: c.itemType,
        productType: c.itemType,
        title,
        courseName: c.itemType === 'course' ? title : undefined,
        comboName: c.itemType === 'combo' ? title : undefined,
        providerId,
        providerName,
        facultyId,
        facultyName,
        subject,
        subjects: subjectsList.length > 0 ? subjectsList : undefined,
        level,
        mode,
        attempt,
        views,
        validity,
        mrp: authoritativeMrp,
        partnerPrice: authoritativePartnerPrice,
        discountAmount: discount,
        discount,
        fulfillmentStatus: 'PENDING' as ItemFulfillmentStatus,
        activationStatus: 'PENDING' as ActivationStatus,
      };
    });

    const totalDiscount = Math.max(0, subtotalMRP - payableAmount);

    return {
      validatedItems,
      subtotalMRP,
      totalDiscount,
      payableAmount,
    };
  },

  createOrder(
    arg1: CartItem[] | any, 
    arg2?: StudentCheckoutInfo | any, 
    arg3: string = 'std_demo_1'
  ): Order {
    const orders = this.getOrders();
    const now = new Date().toISOString();
    const orderNumber = Math.floor(1000 + Math.random() * 9000);
    const orderId = `ORD-2026-${orderNumber}`;

    if (Array.isArray(arg1)) {
      const cartItems: CartItem[] = arg1;
      const checkoutInfo: StudentCheckoutInfo = arg2 || {};
      const studentId = arg3;

      // Server-side validation of prices
      const { validatedItems, subtotalMRP, totalDiscount, payableAmount } = this.validateAndCalculateCart(cartItems);

      const shippingAddressObj = {
        address: checkoutInfo.shippingAddress || checkoutInfo.address || '104, Blue Ridge Towers',
        landmark: checkoutInfo.landmark || 'Near Metro',
        city: checkoutInfo.city || 'Pune',
        state: checkoutInfo.state || 'Maharashtra',
        country: checkoutInfo.country || 'India',
        pinCode: checkoutInfo.pinCode || '411057'
      };

      const initialTimeline: OrderTimelineEntry[] = [
        {
          timelineId: `tl_${orderId}_1`,
          orderId,
          status: 'PAYMENT_SUCCESSFUL',
          title: 'Payment Successful',
          message: `Payment of ₹${payableAmount.toLocaleString('en-IN')} confirmed via Razorpay checkout.`,
          changedBy: 'system',
          actorName: 'Razorpay Payment Gateway',
          changedAt: now,
        },
        {
          timelineId: `tl_${orderId}_2`,
          orderId,
          status: 'ORDER_CONFIRMED',
          title: 'Order Confirmed',
          message: 'Order received and queued for partner faculty assignment.',
          changedBy: 'system',
          actorName: 'Automated Order Engine',
          changedAt: new Date(Date.now() + 10000).toISOString(),
        }
      ];

      const newOrder: Order = {
        orderId,
        userId: studentId,
        studentId,
        studentName: checkoutInfo.fullName || 'Student',
        studentEmail: checkoutInfo.email || 'student@example.com',
        email: checkoutInfo.email || 'student@example.com',
        studentMobile: checkoutInfo.mobile || '+91 98765 43210',
        mobile: checkoutInfo.mobile || '+91 98765 43210',
        studentInfo: {
          fullName: checkoutInfo.fullName || 'Student',
          email: checkoutInfo.email || 'student@example.com',
          mobile: checkoutInfo.mobile || '+91 98765 43210',
          attempt: checkoutInfo.attempt || 'May 2026'
        },
        shippingAddress: shippingAddressObj,
        landmark: shippingAddressObj.landmark,
        city: shippingAddressObj.city,
        state: shippingAddressObj.state,
        country: shippingAddressObj.country,
        pinCode: shippingAddressObj.pinCode,
        items: validatedItems,
        checkoutInfo,
        pricing: {
          subtotalMRP,
          totalDiscount,
          payableAmount,
          currency: 'INR'
        },
        payment: {
          paymentStatus: 'PAID',
          paymentGateway: 'Razorpay Standard Checkout',
          paymentId: `pay_rzp_${Date.now()}`,
          transactionId: `txn_rzp_${orderNumber}`,
          orderReference: orderId,
          paidAt: now,
        },
        totalMrp: subtotalMRP,
        totalPartnerPrice: payableAmount,
        totalSavings: totalDiscount,
        status: 'ORDER_CONFIRMED',
        orderStatus: 'ORDER_CONFIRMED',
        refundStatus: 'NOT_REQUESTED',
        timeline: initialTimeline,
        trackingNumber: `EXP-${Math.floor(100000 + Math.random() * 900000)}`,
        courierPartner: 'Express Air Courier',
        dispatchDate: new Date(Date.now() + 86400000).toISOString(),
        providerNotes: 'Order confirmed and queued for fulfillment.',
        notes: checkoutInfo.orderNotes || '',
        createdAt: now,
        updatedAt: now,
      };

      orders.unshift(newOrder);
      saveStorage(STORAGE_KEYS.ORDERS, orders);

      NotificationService.notifyPaymentSuccessful(newOrder);
      NotificationService.notifyOrderConfirmed(newOrder);
      AuditService.logAction({
        actorId: studentId,
        actorRole: 'student',
        actorName: newOrder.studentName,
        action: 'ORDER_PLACED',
        resourceType: 'order',
        resourceId: newOrder.orderId,
        details: `Placed order #${newOrder.orderId} with ${newOrder.items.length} items (₹${newOrder.totalPartnerPrice})`,
      });

      return newOrder;
    } else {
      // Object payload format
      const payload = arg1;
      const subtotal = payload.totalMrp || 10000;
      const payable = payload.totalPartnerPrice || 8000;
      const discount = Math.max(0, subtotal - payable);

      const initialTimeline: OrderTimelineEntry[] = [
        {
          timelineId: `tl_${orderId}_1`,
          orderId,
          status: 'PAYMENT_SUCCESSFUL',
          title: 'Payment Successful',
          message: `Payment of ₹${payable.toLocaleString('en-IN')} confirmed.`,
          changedBy: 'system',
          actorName: 'Razorpay Gateway',
          changedAt: now,
        },
        {
          timelineId: `tl_${orderId}_2`,
          orderId,
          status: 'ORDER_CONFIRMED',
          title: 'Order Confirmed',
          message: 'Order accepted in system.',
          changedBy: 'system',
          actorName: 'Order Engine',
          changedAt: new Date(Date.now() + 5000).toISOString(),
        }
      ];

      const newOrder: Order = {
        orderId,
        userId: payload.userId || 'std_demo_1',
        studentId: payload.userId || 'std_demo_1',
        studentName: payload.studentInfo?.fullName || 'Student',
        studentEmail: payload.studentInfo?.email || 'student@example.com',
        email: payload.studentInfo?.email || 'student@example.com',
        studentMobile: payload.studentInfo?.mobile || '+91 98765 43210',
        mobile: payload.studentInfo?.mobile || '+91 98765 43210',
        studentInfo: payload.studentInfo,
        shippingAddress: payload.shippingAddress,
        landmark: payload.shippingAddress?.landmark,
        city: payload.shippingAddress?.city,
        state: payload.shippingAddress?.state,
        country: payload.shippingAddress?.country || 'India',
        pinCode: payload.shippingAddress?.pinCode,
        items: (payload.items || []).map((it: any) => ({
          ...it,
          productId: it.productId || it.itemId,
          providerId: it.providerId || 'prov_vsmart',
          fulfillmentStatus: 'PENDING',
          activationStatus: 'PENDING',
        })),
        pricing: {
          subtotalMRP: subtotal,
          totalDiscount: discount,
          payableAmount: payable,
          currency: 'INR'
        },
        payment: {
          paymentStatus: 'PAID',
          paymentGateway: 'Razorpay',
          paymentId: `pay_${Date.now()}`,
          transactionId: `txn_${orderNumber}`,
          paidAt: now,
        },
        totalMrp: subtotal,
        totalPartnerPrice: payable,
        totalSavings: discount,
        status: 'ORDER_CONFIRMED',
        orderStatus: 'ORDER_CONFIRMED',
        refundStatus: 'NOT_REQUESTED',
        timeline: initialTimeline,
        trackingNumber: `EXP-${Math.floor(100000 + Math.random() * 900000)}`,
        courierPartner: 'Express Air Courier',
        dispatchDate: new Date(Date.now() + 86400000).toISOString(),
        providerNotes: payload.notes || 'Order placed.',
        notes: payload.notes || '',
        createdAt: now,
        updatedAt: now,
      };

      orders.unshift(newOrder);
      saveStorage(STORAGE_KEYS.ORDERS, orders);

      NotificationService.notifyPaymentSuccessful(newOrder);
      return newOrder;
    }
  },

  // Transition entire order status + add timeline entry
  transitionOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    options?: {
      changedBy?: 'student' | 'admin' | 'provider' | 'system';
      actorName?: string;
      message?: string;
      trackingNumber?: string;
      courierPartner?: string;
      licenseKey?: string;
      providerNotes?: string;
    }
  ): Order {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.orderId === orderId);
    if (index === -1) throw new Error(`Order ${orderId} not found`);

    const currentOrder = orders[index];
    const now = new Date().toISOString();
    const changedBy = options?.changedBy || 'admin';
    const actorName = options?.actorName || 'Super Administrator';

    const statusTitles: Record<string, string> = {
      PAYMENT_PENDING: 'Payment Pending',
      PAYMENT_SUCCESSFUL: 'Payment Successful',
      ORDER_CONFIRMED: 'Order Confirmed',
      PROCESSING: 'Processing Order',
      SENT_TO_PROVIDER: 'Sent to Provider',
      COURSE_ACTIVATION_PENDING: 'Course Activation Pending',
      COURSE_ACTIVATED: 'Course Activated',
      COMPLETED: 'Order Completed',
      PAYMENT_FAILED: 'Payment Failed',
      CANCELLED: 'Order Cancelled',
      REFUND_INITIATED: 'Refund Initiated',
      REFUNDED: 'Refund Completed',
      Pending: 'Payment Pending',
      Confirmed: 'Order Confirmed',
      Processing: 'Processing Order',
      'Key Sent': 'Course Key Issued',
      Dispatched: 'Dispatched',
      Delivered: 'Delivered',
      Completed: 'Order Completed',
      Cancelled: 'Cancelled',
    };

    const title = statusTitles[newStatus] || newStatus;
    const defaultMessages: Record<string, string> = {
      PROCESSING: 'Order under verification and batch grouping.',
      SENT_TO_PROVIDER: 'Order forwarded to authorized faculty provider portal for serial keys & study material shipment.',
      COURSE_ACTIVATION_PENDING: 'Provider generated registration ticket. Awaiting serial key provisioning.',
      COURSE_ACTIVATED: 'Software serial key and video access links active.',
      COMPLETED: 'All course items activated and study kits delivered.',
      CANCELLED: 'Order cancelled.',
      REFUND_INITIATED: 'Refund process started.',
      REFUNDED: 'Refund issued to customer payment method.',
    };

    const message = options?.message || defaultMessages[newStatus] || `Status updated to ${newStatus}.`;

    const timelineEntry: OrderTimelineEntry = {
      timelineId: `tl_${orderId}_${Date.now()}`,
      orderId,
      status: newStatus,
      title,
      message,
      changedBy,
      actorName,
      changedAt: now,
    };

    const existingTimeline = currentOrder.timeline || [];
    const updatedTimeline = [...existingTimeline, timelineEntry];

    const sentToProviderAt = newStatus === 'SENT_TO_PROVIDER' ? now : currentOrder.sentToProviderAt;
    const sentBy = newStatus === 'SENT_TO_PROVIDER' ? actorName : currentOrder.sentBy;

    const updatedItems = (currentOrder.items || []).map(item => {
      if (newStatus === 'COURSE_ACTIVATED' || newStatus === 'COMPLETED') {
        const actDate = item.activationDate || now;
        return {
          ...item,
          fulfillmentStatus: 'ACTIVATED' as ItemFulfillmentStatus,
          activationStatus: 'ACTIVE' as ActivationStatus,
          activationDate: actDate,
          expiryDate: item.expiryDate || calculateExpiryDate(actDate, item.validity),
          accessUrl: item.accessUrl || 'https://player.aldine.edu.in/login',
        };
      }
      if (newStatus === 'SENT_TO_PROVIDER' && item.fulfillmentStatus === 'PENDING') {
        return {
          ...item,
          fulfillmentStatus: 'SENT_TO_PROVIDER' as ItemFulfillmentStatus,
          sentToProviderAt: now,
          sentBy: actorName,
        };
      }
      return item;
    });

    const updatedOrder: Order = {
      ...currentOrder,
      status: newStatus,
      orderStatus: newStatus,
      timeline: updatedTimeline,
      items: updatedItems,
      sentToProviderAt,
      sentBy,
      trackingNumber: options?.trackingNumber !== undefined ? options.trackingNumber : currentOrder.trackingNumber,
      courierPartner: options?.courierPartner !== undefined ? options.courierPartner : currentOrder.courierPartner,
      licenseKey: options?.licenseKey !== undefined ? options.licenseKey : currentOrder.licenseKey,
      providerNotes: options?.providerNotes !== undefined ? options.providerNotes : currentOrder.providerNotes,
      updatedAt: now,
    };

    orders[index] = updatedOrder;
    saveStorage(STORAGE_KEYS.ORDERS, orders);

    // Notifications
    if (newStatus === 'ORDER_CONFIRMED') NotificationService.notifyOrderConfirmed(updatedOrder);
    else if (newStatus === 'SENT_TO_PROVIDER') NotificationService.notifyOrderSentToProvider(updatedOrder);
    else if (newStatus === 'COURSE_ACTIVATED') {
      updatedOrder.items.forEach(it => NotificationService.notifyCourseActivated(updatedOrder, it.title, it.accessUrl));
    }
    else if (newStatus === 'COMPLETED') NotificationService.notifyOrderCompleted(updatedOrder);
    else NotificationService.notifyOrderStatusUpdate(updatedOrder, newStatus, message);

    AuditService.logAction({
      actorId: changedBy === 'student' ? updatedOrder.studentId : 'admin_sys',
      actorRole: changedBy,
      actorName,
      action: 'ORDER_STATUS_CHANGED',
      resourceType: 'order',
      resourceId: orderId,
      details: `Changed order #${orderId} status to ${newStatus}`,
    });

    return updatedOrder;
  },

  // Item-level fulfillment (Crucial for multi-provider orders)
  updateOrderItemFulfillment(
    orderId: string,
    itemId: string,
    updates: {
      fulfillmentStatus?: ItemFulfillmentStatus;
      activationStatus?: ActivationStatus;
      accessUrl?: string;
      activationReference?: string;
      sentToProviderAt?: string;
      sentBy?: string;
      providerNotes?: string;
      actorName?: string;
      actorRole?: 'admin' | 'provider';
    }
  ): Order {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.orderId === orderId);
    if (index === -1) throw new Error(`Order ${orderId} not found`);

    const order = orders[index];
    const now = new Date().toISOString();
    let updatedItemTitle = '';

    const newItems = order.items.map(item => {
      if (item.itemId === itemId || item.productId === itemId) {
        updatedItemTitle = item.title;
        const activationDate = updates.activationStatus === 'ACTIVE' ? (item.activationDate || now) : item.activationDate;
        const expiryDate = activationDate ? calculateExpiryDate(activationDate, item.validity) : item.expiryDate;

        return {
          ...item,
          ...updates,
          activationDate,
          expiryDate,
        };
      }
      return item;
    });

    const allActivated = newItems.every(it => it.activationStatus === 'ACTIVE');
    const allCompleted = newItems.every(it => it.fulfillmentStatus === 'COMPLETED');
    const anySentToProvider = newItems.some(it => it.fulfillmentStatus === 'SENT_TO_PROVIDER' || it.fulfillmentStatus === 'ACTIVATION_PENDING');

    let newOverallStatus = order.status;
    if (allCompleted) newOverallStatus = 'COMPLETED';
    else if (allActivated) newOverallStatus = 'COURSE_ACTIVATED';
    else if (anySentToProvider && (order.status === 'ORDER_CONFIRMED' || order.status === 'PROCESSING')) {
      newOverallStatus = 'SENT_TO_PROVIDER';
    }

    const timelineEntry: OrderTimelineEntry = {
      timelineId: `tl_${orderId}_${Date.now()}`,
      orderId,
      status: newOverallStatus,
      title: `Item Update: ${updatedItemTitle || 'Course Item'}`,
      message: `Item status set to ${updates.fulfillmentStatus || updates.activationStatus} by ${updates.actorName || 'Authorized Provider'}.`,
      changedBy: updates.actorRole || 'provider',
      actorName: updates.actorName || 'Provider Fulfillment Desk',
      changedAt: now,
    };

    const updatedOrder: Order = {
      ...order,
      items: newItems,
      status: newOverallStatus,
      orderStatus: newOverallStatus,
      timeline: [...(order.timeline || []), timelineEntry],
      updatedAt: now,
    };

    orders[index] = updatedOrder;
    saveStorage(STORAGE_KEYS.ORDERS, orders);

    if (updates.activationStatus === 'ACTIVE') {
      NotificationService.notifyCourseActivated(updatedOrder, updatedItemTitle, updates.accessUrl);
    }

    AuditService.logAction({
      actorId: updates.actorRole === 'provider' ? 'provider_partner' : 'admin_sys',
      actorRole: updates.actorRole || 'provider',
      actorName: updates.actorName || 'Provider Desk',
      action: 'ITEM_FULFILLMENT_UPDATED',
      resourceType: 'order',
      resourceId: orderId,
      details: `Updated item "${updatedItemTitle}" in order #${orderId} to status: ${updates.fulfillmentStatus || updates.activationStatus}`,
    });

    return updatedOrder;
  },

  // Refunds
  initiateRefund(orderId: string, amount: number, reason: string, actorName: string = 'Super Administrator'): Order {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.orderId === orderId);
    if (index === -1) throw new Error('Order not found');

    const now = new Date().toISOString();
    const order = orders[index];

    const timelineEntry: OrderTimelineEntry = {
      timelineId: `tl_${orderId}_${Date.now()}`,
      orderId,
      status: 'REFUND_INITIATED',
      title: 'Refund Initiated',
      message: `Refund of ₹${amount.toLocaleString('en-IN')} initiated. Reason: ${reason}`,
      changedBy: 'admin',
      actorName,
      changedAt: now,
    };

    const updated: Order = {
      ...order,
      status: 'REFUND_INITIATED',
      orderStatus: 'REFUND_INITIATED',
      refundStatus: 'PROCESSING',
      refundAmount: amount,
      refundReason: reason,
      refundInitiatedAt: now,
      timeline: [...(order.timeline || []), timelineEntry],
      updatedAt: now,
    };

    orders[index] = updated;
    saveStorage(STORAGE_KEYS.ORDERS, orders);
    NotificationService.notifyRefundUpdate(updated, 'PROCESSING', amount, reason);
    AuditService.logAction({
      actorId: 'admin_sys',
      actorRole: 'admin',
      actorName,
      action: 'REFUND_INITIATED',
      resourceType: 'refund',
      resourceId: orderId,
      details: `Initiated refund of ₹${amount} for order #${orderId} (${reason})`,
    });

    return updated;
  },

  completeRefund(orderId: string, actorName: string = 'Super Administrator'): Order {
    const orders = this.getOrders();
    const index = orders.findIndex(o => o.orderId === orderId);
    if (index === -1) throw new Error('Order not found');

    const now = new Date().toISOString();
    const order = orders[index];
    const amount = order.refundAmount || order.totalPartnerPrice;

    const timelineEntry: OrderTimelineEntry = {
      timelineId: `tl_${orderId}_${Date.now()}`,
      orderId,
      status: 'REFUNDED',
      title: 'Refund Completed',
      message: `Refund of ₹${amount.toLocaleString('en-IN')} successfully credited to customer source account.`,
      changedBy: 'admin',
      actorName,
      changedAt: now,
    };

    const updated: Order = {
      ...order,
      status: 'REFUNDED',
      orderStatus: 'REFUNDED',
      refundStatus: 'REFUNDED',
      refundCompletedAt: now,
      timeline: [...(order.timeline || []), timelineEntry],
      updatedAt: now,
    };

    orders[index] = updated;
    saveStorage(STORAGE_KEYS.ORDERS, orders);
    NotificationService.notifyRefundUpdate(updated, 'REFUNDED', amount);
    AuditService.logAction({
      actorId: 'admin_sys',
      actorRole: 'admin',
      actorName,
      action: 'REFUND_COMPLETED',
      resourceType: 'refund',
      resourceId: orderId,
      details: `Completed refund of ₹${amount} for order #${orderId}`,
    });

    return updated;
  },

  // Student Activated Courses (Requirement 6)
  getActivatedCoursesForStudent(studentEmail: string, userId?: string): ActivatedCourse[] {
    const studentOrders = this.getOrdersByStudent(studentEmail, userId);
    const activatedList: ActivatedCourse[] = [];

    studentOrders.forEach(order => {
      order.items.forEach(item => {
        const isCourseActive = item.activationStatus === 'ACTIVE' || 
                               order.status === 'COURSE_ACTIVATED' || 
                               order.status === 'COMPLETED' ||
                               order.status === 'Dispatched' ||
                               order.status === 'Key Sent';

        if (isCourseActive) {
          const actDate = item.activationDate || order.createdAt;
          const expDate = item.expiryDate || calculateExpiryDate(actDate, item.validity);
          const isExpired = isCourseExpired(expDate);

          activatedList.push({
            enrollmentId: `enr_${order.orderId}_${item.itemId}`,
            orderId: order.orderId,
            itemId: item.itemId,
            courseId: item.itemType === 'course' ? item.productId : undefined,
            comboId: item.itemType === 'combo' ? item.productId : undefined,
            courseName: item.title,
            facultyName: item.facultyName,
            subject: item.subject,
            level: item.level,
            attempt: item.attempt,
            mode: item.mode,
            views: item.views,
            validity: item.validity,
            activationDate: actDate,
            expiryDate: expDate,
            accessUrl: item.accessUrl || (
              item.providerId === 'prov_aldine' ? 'https://player.aldine.edu.in' :
              item.providerId === 'prov_bbvirtus' ? 'https://bbvirtuals.com/login' :
              'https://vsmartacademy.com/student-login'
            ),
            activationReference: item.activationReference || order.licenseKey || `KEY-${order.orderId.replace('ORD-', '')}`,
            providerId: item.providerId,
            providerName: item.providerName,
            status: isExpired ? 'EXPIRED' : 'ACTIVE',
          });
        }
      });
    });

    return activatedList;
  },

  // Legacy updateOrderStatus compatibility wrapper
  updateOrderStatus(
    orderId: string, 
    status: OrderStatus, 
    extraInfo?: { trackingNumber?: string; licenseKey?: string; courierPartner?: string; providerNotes?: string } | string,
    licenseKey?: string,
    providerNotes?: string
  ): Order {
    const opts = typeof extraInfo === 'object' ? extraInfo : {
      trackingNumber: typeof extraInfo === 'string' ? extraInfo : undefined,
      licenseKey,
      providerNotes,
    };
    return this.transitionOrderStatus(orderId, status, opts);
  },

  // CSV Export for Admin Orders (Requirement 24)
  exportOrdersToCSV(ordersList?: Order[]): string {
    const orders = ordersList || this.getOrders();
    const headers = [
      'Order ID',
      'Date',
      'Student Name',
      'Email',
      'Mobile',
      'Course / Combo Items',
      'Faculty',
      'Subject',
      'Level',
      'Attempt',
      'Provider(s)',
      'Total MRP (INR)',
      'Partner Price (INR)',
      'Total Savings (INR)',
      'Payment Status',
      'Order Status',
      'Refund Status',
      'Courier Tracking'
    ];

    const rows = orders.map(o => {
      const itemTitles = o.items.map(it => it.title).join(' | ');
      const faculties = Array.from(new Set(o.items.map(it => it.facultyName))).join(', ');
      const subjects = Array.from(new Set(o.items.map(it => it.subject))).join(', ');
      const levels = Array.from(new Set(o.items.map(it => it.level))).join(', ');
      const attempts = Array.from(new Set(o.items.map(it => it.attempt))).join(', ');
      const providers = Array.from(new Set(o.items.map(it => it.providerName || it.providerId))).join(', ');

      return [
        `"${o.orderId}"`,
        `"${new Date(o.createdAt).toLocaleDateString('en-IN')}"`,
        `"${o.studentName.replace(/"/g, '""')}"`,
        `"${o.studentEmail}"`,
        `"${o.studentMobile}"`,
        `"${itemTitles.replace(/"/g, '""')}"`,
        `"${faculties.replace(/"/g, '""')}"`,
        `"${subjects.replace(/"/g, '""')}"`,
        `"${levels}"`,
        `"${attempts}"`,
        `"${providers}"`,
        o.totalMrp,
        o.totalPartnerPrice,
        o.totalSavings,
        `"${o.payment?.paymentStatus || 'PAID'}"`,
        `"${o.status}"`,
        `"${o.refundStatus || 'NOT_REQUESTED'}"`,
        `"${o.trackingNumber || 'N/A'}"`
      ].join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  },

  // ==========================================
  // PHASE A: COMPARISON SYSTEM
  // ==========================================
  getCompareIds(): string[] {
    return loadStorage<string[]>(STORAGE_KEYS.COMPARE, []);
  },

  getCompareList(): string[] {
    return this.getCompareIds();
  },

  addToCompare(id: string): { success: boolean; message: string; count: number } {
    const list = this.getCompareIds();
    if (list.includes(id)) {
      return { success: true, message: 'Already in comparison', count: list.length };
    }
    if (list.length >= 4) {
      return { success: false, message: 'You can compare maximum 4 courses at a time.', count: list.length };
    }
    const updated = [...list, id];
    saveStorage(STORAGE_KEYS.COMPARE, updated);
    return { success: true, message: 'Added to comparison', count: updated.length };
  },

  removeFromCompare(id: string): void {
    const list = this.getCompareIds();
    saveStorage(STORAGE_KEYS.COMPARE, list.filter(x => x !== id));
  },

  clearCompare(): void {
    saveStorage(STORAGE_KEYS.COMPARE, []);
  },

  isInCompare(id: string): boolean {
    return this.getCompareIds().includes(id);
  },

  getComparedProducts(): { courses: Course[]; combos: Combo[] } {
    const ids = this.getCompareIds();
    const allCourses = this.getCourses();
    const allCombos = this.getCombos();
    const courses = allCourses.filter(c => ids.includes(c.courseId));
    const combos = allCombos.filter(c => ids.includes(c.comboId));
    return { courses, combos };
  },

  // ==========================================
  // PHASE A: WISHLIST SYSTEM
  // ==========================================
  getWishlist(studentId: string = 'std_demo_1'): WishlistItem[] {
    const allWishlists = loadStorage<WishlistItem[]>(STORAGE_KEYS.WISHLISTS, [
      {
        wishlistId: 'wish_1',
        studentId: 'std_demo_1',
        productId: 'crs_final_fr_ps',
        productType: 'course',
        createdAt: '2026-02-25T10:00:00.000Z'
      },
      {
        wishlistId: 'wish_2',
        studentId: 'std_demo_1',
        productId: 'cmb_final_tax_duo',
        productType: 'combo',
        createdAt: '2026-02-26T12:00:00.000Z'
      }
    ]);
    return allWishlists.filter(w => w.studentId === studentId);
  },

  isInWishlist(productId: string, studentId: string = 'std_demo_1'): boolean {
    const items = this.getWishlist(studentId);
    return items.some(w => w.productId === productId);
  },

  toggleWishlist(productId: string, productType: 'course' | 'combo', studentId: string = 'std_demo_1'): boolean {
    const all = loadStorage<WishlistItem[]>(STORAGE_KEYS.WISHLISTS, []);
    const exists = all.find(w => w.studentId === studentId && w.productId === productId);
    if (exists) {
      saveStorage(STORAGE_KEYS.WISHLISTS, all.filter(w => !(w.studentId === studentId && w.productId === productId)));
      return false;
    } else {
      const newItem: WishlistItem = {
        wishlistId: `wish_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        studentId,
        productId,
        productType,
        createdAt: new Date().toISOString()
      };
      saveStorage(STORAGE_KEYS.WISHLISTS, [newItem, ...all]);
      return true;
    }
  },

  removeFromWishlist(productId: string, studentId: string = 'std_demo_1'): void {
    const all = loadStorage<WishlistItem[]>(STORAGE_KEYS.WISHLISTS, []);
    saveStorage(STORAGE_KEYS.WISHLISTS, all.filter(w => !(w.studentId === studentId && w.productId === productId)));
  },

  getWishlistDetails(studentId: string = 'std_demo_1'): { courses: Course[]; combos: Combo[] } {
    const wishlist = this.getWishlist(studentId);
    const courses: Course[] = [];
    const combos: Combo[] = [];
    wishlist.forEach(w => {
      if (w.productType === 'combo') {
        const combo = this.getComboById(w.productId);
        if (combo) combos.push(combo);
      } else {
        const course = this.getCourseById(w.productId);
        if (course) courses.push(course);
      }
    });
    return { courses, combos };
  },

  // ==========================================
  // PHASE A: RECENTLY VIEWED
  // ==========================================
  trackRecentlyViewed(item: Course | Combo, productType: 'course' | 'combo'): void {
    const list = loadStorage<RecentlyViewedItem[]>(STORAGE_KEYS.RECENTLY_VIEWED, []);
    const productId = productType === 'course' ? (item as Course).courseId : (item as Combo).comboId;
    const title = productType === 'course' ? (item as Course).courseName : (item as Combo).comboName;
    const subject = productType === 'course' ? (item as Course).subject : (item as Combo).subjects?.join(', ') || '';
    
    const filtered = list.filter(x => x.productId !== productId);
    const entry: RecentlyViewedItem = {
      productId,
      productType,
      title,
      facultyName: item.facultyName,
      providerName: item.providerName,
      level: item.level,
      subject,
      mrp: item.mrp,
      partnerPrice: item.partnerPrice,
      discountPercentage: item.discountPercentage,
      imageUrl: item.imageUrl,
      mode: item.mode,
      attempt: item.attempt,
      viewedAt: new Date().toISOString()
    };
    saveStorage(STORAGE_KEYS.RECENTLY_VIEWED, [entry, ...filtered].slice(0, 12));
  },

  getRecentlyViewed(): RecentlyViewedItem[] {
    return loadStorage<RecentlyViewedItem[]>(STORAGE_KEYS.RECENTLY_VIEWED, []);
  },

  clearRecentlyViewed(): void {
    saveStorage(STORAGE_KEYS.RECENTLY_VIEWED, []);
  },

  // ==========================================
  // PHASE B: COUPONS SYSTEM
  // ==========================================
  getCoupons(): Coupon[] {
    return loadStorage<Coupon[]>(STORAGE_KEYS.COUPONS, SEED_COUPONS);
  },

  getCouponByCode(code: string): Coupon | undefined {
    const coupons = this.getCoupons();
    return coupons.find(c => c.couponCode.trim().toUpperCase() === code.trim().toUpperCase() && c.active);
  },

  validateCoupon(
    code: string,
    cartTotal: number,
    studentId: string = 'std_demo_1',
    cartItems?: CartItem[]
  ): { valid: boolean; discountAmount: number; message: string; coupon?: Coupon } {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      return { valid: false, discountAmount: 0, message: 'Please enter a coupon code.' };
    }
    const coupon = this.getCouponByCode(normalized);
    if (!coupon) {
      return { valid: false, discountAmount: 0, message: `Coupon code "${normalized}" is invalid or expired.` };
    }

    const now = new Date();
    if (new Date(coupon.validFrom) > now || new Date(coupon.validUntil) < now) {
      return { valid: false, discountAmount: 0, message: `Coupon "${coupon.couponCode}" is not active or has expired.` };
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { valid: false, discountAmount: 0, message: `Coupon "${coupon.couponCode}" usage limit has been reached.` };
    }

    if (cartTotal < coupon.minimumOrderValue) {
      return {
        valid: false,
        discountAmount: 0,
        message: `Minimum cart value of ₹${coupon.minimumOrderValue.toLocaleString('en-IN')} required to use this coupon.`
      };
    }

    // Target product/level check if defined
    if (cartItems && cartItems.length > 0) {
      if (coupon.applicableLevels && coupon.applicableLevels.length > 0) {
        const hasMatchingLevel = cartItems.some(it => coupon.applicableLevels?.includes(it.item.level));
        if (!hasMatchingLevel) {
          return {
            valid: false,
            discountAmount: 0,
            message: `Coupon is valid only for ${coupon.applicableLevels.join(', ')} courses.`
          };
        }
      }
    }

    let calculatedDiscount = 0;
    if (coupon.discountType === 'PERCENTAGE') {
      calculatedDiscount = Math.round((cartTotal * coupon.discountValue) / 100);
      if (coupon.maximumDiscount && calculatedDiscount > coupon.maximumDiscount) {
        calculatedDiscount = coupon.maximumDiscount;
      }
    } else {
      calculatedDiscount = coupon.discountValue;
    }

    // Ensure discount never exceeds total
    calculatedDiscount = Math.min(calculatedDiscount, cartTotal);

    return {
      valid: true,
      discountAmount: calculatedDiscount,
      message: `Coupon "${coupon.couponCode}" applied successfully! You saved ₹${calculatedDiscount.toLocaleString('en-IN')}`,
      coupon
    };
  },

  addCoupon(couponData: Omit<Coupon, 'couponId' | 'usedCount' | 'createdAt' | 'updatedAt'>): Coupon {
    const coupons = this.getCoupons();
    const newCoupon: Coupon = {
      ...couponData,
      couponId: `cpn_${Date.now()}`,
      couponCode: couponData.couponCode.trim().toUpperCase(),
      usedCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    saveStorage(STORAGE_KEYS.COUPONS, [newCoupon, ...coupons]);
    AuditService.logAction({
      actorId: 'admin_sys',
      actorRole: 'admin',
      actorName: 'Marketplace Admin',
      action: 'COUPON_CREATED',
      resourceType: 'system' as any,
      resourceId: newCoupon.couponId,
      details: `Created promotional coupon ${newCoupon.couponCode} with discount ${newCoupon.discountValue}${newCoupon.discountType === 'PERCENTAGE' ? '%' : ' INR'}`
    });
    return newCoupon;
  },

  updateCoupon(couponId: string, updates: Partial<Coupon>): Coupon {
    const coupons = this.getCoupons();
    const idx = coupons.findIndex(c => c.couponId === couponId);
    if (idx === -1) throw new Error('Coupon not found');
    coupons[idx] = {
      ...coupons[idx],
      ...updates,
      updatedAt: new Date().toISOString()
    };
    saveStorage(STORAGE_KEYS.COUPONS, coupons);
    return coupons[idx];
  },

  deleteCoupon(couponId: string): void {
    const coupons = this.getCoupons();
    saveStorage(STORAGE_KEYS.COUPONS, coupons.filter(c => c.couponId !== couponId));
  },

  incrementCouponUsage(couponId: string): void {
    const coupons = this.getCoupons();
    const idx = coupons.findIndex(c => c.couponId === couponId);
    if (idx !== -1) {
      coupons[idx].usedCount = (coupons[idx].usedCount || 0) + 1;
      saveStorage(STORAGE_KEYS.COUPONS, coupons);
    }
  },

  // ==========================================
  // PHASE B: COMBO RECOMMENDATIONS & CROSS-SELL
  // ==========================================
  getRecommendedCombosForCourse(courseId: string): Combo[] {
    const course = this.getCourseById(courseId);
    if (!course) return [];
    const allCombos = this.getCombos();
    return allCombos.filter(combo => {
      if (!combo.active) return false;
      const sameLevel = combo.level === course.level;
      const sameFaculty = combo.facultyId === course.facultyId || combo.facultyName.includes(course.facultyName);
      const sameSubject = combo.subjects?.some(s => s.toLowerCase().includes(course.subject.toLowerCase()) || course.subject.toLowerCase().includes(s.toLowerCase()));
      return sameLevel && (sameFaculty || sameSubject);
    }).slice(0, 3);
  },

  getRelatedProducts(product: Course | Combo, productType: 'course' | 'combo'): (Course | Combo)[] {
    const allCourses = this.getCourses().filter(c => c.active);
    const allCombos = this.getCombos().filter(c => c.active);
    const currentId = productType === 'course' ? (product as Course).courseId : (product as Combo).comboId;

    const relatedCourses = allCourses.filter(c => c.courseId !== currentId && c.level === product.level && (c.facultyId === product.facultyId || c.providerId === product.providerId));
    const relatedCombos = allCombos.filter(c => c.comboId !== currentId && c.level === product.level);

    return [...relatedCourses, ...relatedCombos].slice(0, 4);
  },

  // ==========================================
  // PHASE B: FACULTY & PROVIDER PROFILE DATA
  // ==========================================
  getFacultyProfile(facultyId: string): { faculty?: Faculty; courses: Course[]; combos: Combo[] } {
    const faculty = this.getFacultyById(facultyId);
    const allCourses = this.getCourses().filter(c => c.facultyId === facultyId || c.facultyName.includes(faculty?.facultyName || ''));
    const allCombos = this.getCombos().filter(c => c.facultyId === facultyId || c.facultyName.includes(faculty?.facultyName || ''));
    return { faculty, courses: allCourses, combos: allCombos };
  },

  getProviderProfile(providerId: string): { provider?: Provider; faculties: Faculty[]; courses: Course[]; combos: Combo[] } {
    const provider = this.getProviderById(providerId);
    const faculties = this.getFaculties().filter(f => f.providerId === providerId);
    const courses = this.getCourses().filter(c => c.providerId === providerId);
    const combos = this.getCombos().filter(c => c.providerId === providerId);
    return { provider, faculties, courses, combos };
  },

  // ==========================================
  // PHASE C: VERIFIED REVIEWS & RATINGS
  // ==========================================
  getReviews(filterStatus?: 'ALL' | 'APPROVED' | 'PENDING' | 'REJECTED'): CourseReview[] {
    const all = loadStorage<CourseReview[]>(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    if (!filterStatus || filterStatus === 'ALL') return all;
    return all.filter(r => r.status === filterStatus);
  },

  getReviewsForProduct(productId: string): CourseReview[] {
    const reviews = this.getReviews('APPROVED');
    return reviews.filter(r => r.productId === productId);
  },

  addReview(reviewData: Omit<CourseReview, 'reviewId' | 'createdAt' | 'status'>, autoApprove?: boolean): CourseReview {
    const all = loadStorage<CourseReview[]>(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    const settings = this.getSettings();
    const shouldApprove = autoApprove !== undefined ? autoApprove : settings.autoApproveReviews;

    const newRev: CourseReview = {
      ...reviewData,
      reviewId: `rev_${Date.now()}`,
      status: shouldApprove ? 'APPROVED' : 'PENDING',
      createdAt: new Date().toISOString(),
    };
    saveStorage(STORAGE_KEYS.REVIEWS, [newRev, ...all]);

    AuditService.logAction({
      actorId: reviewData.studentId,
      actorRole: 'student',
      actorName: reviewData.studentName,
      action: 'REVIEW_SUBMITTED',
      resourceType: 'course',
      resourceId: reviewData.productId,
      details: `Submitted ${newRev.rating}-star review for "${newRev.productTitle}". Status: ${newRev.status}`
    });

    return newRev;
  },

  updateReviewStatus(reviewId: string, status: 'APPROVED' | 'REJECTED'): CourseReview {
    const all = loadStorage<CourseReview[]>(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    const idx = all.findIndex(r => r.reviewId === reviewId);
    if (idx === -1) throw new Error('Review not found');
    all[idx].status = status;
    all[idx].updatedAt = new Date().toISOString();
    saveStorage(STORAGE_KEYS.REVIEWS, all);

    AuditService.logAction({
      actorId: 'admin_sys',
      actorRole: 'admin',
      actorName: 'Marketplace Admin',
      action: status === 'APPROVED' ? 'REVIEW_APPROVED' : 'REVIEW_REJECTED',
      resourceType: 'course',
      resourceId: all[idx].productId,
      details: `Moderated review ${reviewId} to ${status}`
    });

    return all[idx];
  },

  deleteReview(reviewId: string): void {
    const all = loadStorage<CourseReview[]>(STORAGE_KEYS.REVIEWS, SEED_REVIEWS);
    saveStorage(STORAGE_KEYS.REVIEWS, all.filter(r => r.reviewId !== reviewId));
  },

  // ==========================================
  // PHASE C: REFERRAL SYSTEM
  // ==========================================
  getReferrals(): ReferralRecord[] {
    return loadStorage<ReferralRecord[]>(STORAGE_KEYS.REFERRALS, SEED_REFERRALS);
  },

  getReferralsForStudent(studentId: string): ReferralRecord[] {
    const all = this.getReferrals();
    return all.filter(r => r.referrerStudentId === studentId);
  },

  validateReferralCode(code: string, currentStudentId: string = 'std_demo_1'): { valid: boolean; discount: number; message: string; referrerStudentId?: string } {
    const normalized = code.trim().toUpperCase();
    const settings = this.getSettings();
    if (!settings.referralSettings.enabled) {
      return { valid: false, discount: 0, message: 'Referral program is currently not active.' };
    }
    if (!normalized) {
      return { valid: false, discount: 0, message: 'Please enter a referral code.' };
    }
    // Demo logic: If user enters e.g. ADITYA123 or valid code
    if (normalized === 'ADITYA123' && currentStudentId === 'std_demo_1') {
      return { valid: false, discount: 0, message: 'You cannot use your own referral code.' };
    }
    if (normalized.length >= 4) {
      return {
        valid: true,
        discount: settings.referralSettings.newStudentDiscount,
        message: `Referral code "${normalized}" applied! You get ₹${settings.referralSettings.newStudentDiscount} extra discount.`,
        referrerStudentId: 'std_demo_1'
      };
    }
    return { valid: false, discount: 0, message: 'Invalid referral code.' };
  },

  recordReferral(
    code: string,
    newStudentId: string,
    newStudentName: string,
    orderId: string,
    orderAmount: number
  ): ReferralRecord | null {
    const settings = this.getSettings();
    if (!settings.referralSettings.enabled) return null;

    const all = this.getReferrals();
    const record: ReferralRecord = {
      referralId: `ref_${Date.now()}`,
      referralCode: code.trim().toUpperCase(),
      referrerStudentId: 'std_demo_1',
      referrerName: 'Aditya Agarwal',
      newStudentId,
      newStudentName,
      orderId,
      orderAmount,
      rewardAmount: settings.referralSettings.referrerReward,
      status: 'QUALIFIED',
      createdAt: new Date().toISOString()
    };
    saveStorage(STORAGE_KEYS.REFERRALS, [record, ...all]);
    return record;
  },

  updateReferralStatus(referralId: string, status: import('../types').ReferralStatus): ReferralRecord {
    const all = this.getReferrals();
    const idx = all.findIndex(r => r.referralId === referralId);
    if (idx === -1) throw new Error('Referral record not found');
    all[idx].status = status;
    all[idx].updatedAt = new Date().toISOString();
    saveStorage(STORAGE_KEYS.REFERRALS, all);
    return all[idx];
  },

  // ==========================================
  // PHASE C: ALERTS (PRICE DROP & ATTEMPTS)
  // ==========================================
  getAlerts(studentId: string = 'std_demo_1'): ProductAlert[] {
    const all = loadStorage<ProductAlert[]>(STORAGE_KEYS.ALERTS, [
      {
        alertId: 'alrt_1',
        studentId: 'std_demo_1',
        studentEmail: 'adityaagarwal113@gmail.com',
        productId: 'crs_final_fr_ps',
        productType: 'course',
        productTitle: 'CA Final Financial Reporting Regular Batch',
        alertType: 'PRICE_DROP',
        targetPrice: 11000,
        active: true,
        createdAt: '2026-02-26T10:00:00.000Z'
      }
    ]);
    return all.filter(a => a.studentId === studentId);
  },

  createAlert(alertData: Omit<ProductAlert, 'alertId' | 'createdAt' | 'active'>): ProductAlert {
    const all = loadStorage<ProductAlert[]>(STORAGE_KEYS.ALERTS, []);
    const newAlert: ProductAlert = {
      ...alertData,
      alertId: `alrt_${Date.now()}`,
      active: true,
      createdAt: new Date().toISOString()
    };
    saveStorage(STORAGE_KEYS.ALERTS, [newAlert, ...all]);
    return newAlert;
  },

  deleteAlert(alertId: string): void {
    const all = loadStorage<ProductAlert[]>(STORAGE_KEYS.ALERTS, []);
    saveStorage(STORAGE_KEYS.ALERTS, all.filter(a => a.alertId !== alertId));
  },

  // ==========================================
  // PHASE D: BULK PRICING UPDATE
  // ==========================================
  bulkUpdatePrices(
    filters: { level?: string; providerId?: string; facultyId?: string; subject?: string },
    adjustment: { type: 'PERCENT_INC' | 'PERCENT_DEC' | 'FLAT_INC' | 'FLAT_DEC' | 'FIXED_PRICE'; value: number }
  ): { coursesUpdated: number; combosUpdated: number } {
    const courses = this.getCourses();
    const combos = this.getCombos();
    let coursesUpdated = 0;
    let combosUpdated = 0;

    const updatedCourses = courses.map(c => {
      const matchLevel = !filters.level || filters.level === 'All' || c.level === filters.level;
      const matchProvider = !filters.providerId || filters.providerId === 'All' || c.providerId === filters.providerId;
      const matchFaculty = !filters.facultyId || filters.facultyId === 'All' || c.facultyId === filters.facultyId;
      const matchSubject = !filters.subject || filters.subject === 'All' || c.subject.toLowerCase().includes(filters.subject.toLowerCase());

      if (matchLevel && matchProvider && matchFaculty && matchSubject) {
        let newPrice = c.partnerPrice;
        if (adjustment.type === 'PERCENT_INC') newPrice = Math.round(c.partnerPrice * (1 + adjustment.value / 100));
        else if (adjustment.type === 'PERCENT_DEC') newPrice = Math.round(c.partnerPrice * (1 - adjustment.value / 100));
        else if (adjustment.type === 'FLAT_INC') newPrice = c.partnerPrice + adjustment.value;
        else if (adjustment.type === 'FLAT_DEC') newPrice = Math.max(100, c.partnerPrice - adjustment.value);
        else if (adjustment.type === 'FIXED_PRICE') newPrice = adjustment.value;

        coursesUpdated++;
        return {
          ...c,
          partnerPrice: newPrice,
          discountAmount: Math.max(0, c.mrp - newPrice),
          discountPercentage: Math.round(((c.mrp - newPrice) / c.mrp) * 100),
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    const updatedCombos = combos.map(cmb => {
      const matchLevel = !filters.level || filters.level === 'All' || cmb.level === filters.level;
      const matchProvider = !filters.providerId || filters.providerId === 'All' || cmb.providerId === filters.providerId;
      const matchFaculty = !filters.facultyId || filters.facultyId === 'All' || cmb.facultyId === filters.facultyId;

      if (matchLevel && matchProvider && matchFaculty) {
        let newPrice = cmb.partnerPrice;
        if (adjustment.type === 'PERCENT_INC') newPrice = Math.round(cmb.partnerPrice * (1 + adjustment.value / 100));
        else if (adjustment.type === 'PERCENT_DEC') newPrice = Math.round(cmb.partnerPrice * (1 - adjustment.value / 100));
        else if (adjustment.type === 'FLAT_INC') newPrice = cmb.partnerPrice + adjustment.value;
        else if (adjustment.type === 'FLAT_DEC') newPrice = Math.max(100, cmb.partnerPrice - adjustment.value);
        else if (adjustment.type === 'FIXED_PRICE') newPrice = adjustment.value;

        combosUpdated++;
        return {
          ...cmb,
          partnerPrice: newPrice,
          discountAmount: Math.max(0, cmb.mrp - newPrice),
          discountPercentage: Math.round(((cmb.mrp - newPrice) / cmb.mrp) * 100),
          updatedAt: new Date().toISOString()
        };
      }
      return cmb;
    });

    saveStorage(STORAGE_KEYS.COURSES, updatedCourses);
    saveStorage(STORAGE_KEYS.COMBOS, updatedCombos);

    AuditService.logAction({
      actorId: 'admin_sys',
      actorRole: 'admin',
      actorName: 'Marketplace Admin',
      action: 'BULK_PRICE_UPDATE',
      resourceType: 'course',
      resourceId: 'BATCH_PRICING',
      details: `Bulk modified partner pricing: ${coursesUpdated} courses and ${combosUpdated} combos updated. Adjustment: ${adjustment.type} by ${adjustment.value}`
    });

    return { coursesUpdated, combosUpdated };
  },

  // ==========================================
  // PHASE D: BULK CSV IMPORT
  // ==========================================
  importCoursesBulk(importedList: Partial<Course>[]): { imported: number; errors: string[] } {
    const existing = this.getCourses();
    const errors: string[] = [];
    let count = 0;

    const validated: Course[] = [];
    importedList.forEach((row, idx) => {
      if (!row.courseName || !row.subject || !row.facultyName) {
        errors.push(`Row ${idx + 1}: Missing mandatory courseName, subject or facultyName`);
        return;
      }
      const courseId = row.courseId || `crs_import_${Date.now()}_${idx}`;
      const mrp = Number(row.mrp) || 12000;
      const partnerPrice = Number(row.partnerPrice) || Math.round(mrp * 0.8);
      const discountAmount = mrp - partnerPrice;
      const discountPercentage = Math.round((discountAmount / mrp) * 100);

      const course: Course = {
        courseId,
        courseName: row.courseName,
        providerId: row.providerId || 'prov_vsmart',
        providerName: row.providerName || 'VSmart Academy',
        facultyId: row.facultyId || 'fac_praveen_sharma',
        facultyName: row.facultyName,
        subject: row.subject,
        level: (row.level as CALevel) || 'CA Final',
        mode: (row.mode as any) || 'Google Drive',
        attempt: row.attempt || 'May 2026 / Nov 2026',
        views: row.views || '1.5 Views',
        validity: row.validity || '12 Months',
        mrp,
        partnerPrice,
        discountAmount,
        discountPercentage,
        courseType: (row.courseType as any) || 'Regular',
        description: row.description || `${row.courseName} comprehensive batch.`,
        imageUrl: row.imageUrl || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=600&auto=format&fit=crop&q=80',
        active: row.active !== undefined ? row.active : true,
        featured: row.featured !== undefined ? row.featured : false,
        booksIncluded: row.booksIncluded || 'Physical Hardcopy Material Included',
        language: row.language || 'Hinglish',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      validated.push(course);
      count++;
    });

    if (validated.length > 0) {
      saveStorage(STORAGE_KEYS.COURSES, [...validated, ...existing]);
      AuditService.logAction({
        actorId: 'admin_sys',
        actorRole: 'admin',
        actorName: 'Marketplace Admin',
        action: 'COURSES_BULK_IMPORTED',
        resourceType: 'course',
        resourceId: `BATCH_${Date.now()}`,
        details: `Imported ${validated.length} courses via CSV.`
      });
    }

    return { imported: count, errors };
  },

  // ==========================================
  // PHASE E & F: SETTINGS & CONFIGURATION
  // ==========================================
  getSettings(): MarketplaceSettings {
    return loadStorage<MarketplaceSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_MARKETPLACE_SETTINGS);
  },

  saveSettings(updates: Partial<MarketplaceSettings>): MarketplaceSettings {
    const current = this.getSettings();
    const updated = { ...current, ...updates };
    saveStorage(STORAGE_KEYS.SETTINGS, updated);
    AuditService.logAction({
      actorId: 'admin_sys',
      actorRole: 'admin',
      actorName: 'Marketplace Admin',
      action: 'SETTINGS_UPDATED',
      resourceType: 'system' as any,
      resourceId: 'SYS_CONFIG',
      details: 'Updated global marketplace settings, referral parameters, or UPI merchant details.'
    });
    return updated;
  },

  // ==========================================
  // CONVENIENCE & AGGREGATE HELPERS
  // ==========================================
  subscribeToData(listener: Listener): () => void {
    return subscribeToData(listener);
  },

  getCompareCount(): number {
    return this.getCompareList().length;
  },

  getWishlistCount(studentId: string = 'std_demo_1'): number {
    return this.getWishlist(studentId).length;
  },

  getProductReviews(productId: string): CourseReview[] {
    return this.getReviewsForProduct(productId);
  },

  submitReview(reviewData: Omit<CourseReview, 'reviewId' | 'createdAt' | 'status'>, autoApprove?: boolean): CourseReview {
    return this.addReview(reviewData, autoApprove);
  },

  createProductAlert(alertData: Omit<ProductAlert, 'alertId' | 'createdAt' | 'active'>): ProductAlert {
    return this.createAlert(alertData);
  },

  getAuditLogs(): any[] {
    return AuditService.getLogs();
  },

  getAnalytics() {
    const orders = this.getOrders();
    const courses = this.getCourses();
    const faculties = this.getFaculties();
    
    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalPartnerPrice || 0), 0);
    const totalDiscountGiven = orders.reduce((sum, o) => sum + (o.totalSavings || 0), 0);
    const totalOrders = orders.length;
    const totalStudents = new Set(orders.map(o => o.studentEmail || o.studentId)).size || 1;
    const averageOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

    const salesByLevel: Record<string, number> = {
      'CA Foundation': 0,
      'CA Intermediate': 0,
      'CA Final': 0
    };

    const ordersByStatus: Record<string, number> = {
      'Confirmed': 0,
      'Dispatched': 0,
      'Key Sent': 0,
      'Completed': 0
    };

    orders.forEach(o => {
      const st = o.status || 'Confirmed';
      ordersByStatus[st] = (ordersByStatus[st] || 0) + 1;

      o.items?.forEach(it => {
        if (it.level && salesByLevel[it.level] !== undefined) {
          salesByLevel[it.level]++;
        }
      });
    });

    const topFaculties = faculties.slice(0, 5).map(f => {
      const fCourses = courses.filter(c => c.facultyId === f.facultyId);
      const estRevenue = fCourses.reduce((sum, c) => sum + (c.partnerPrice * 4), 0);
      return {
        facultyName: f.facultyName,
        courseCount: fCourses.length,
        revenue: estRevenue
      };
    });

    return {
      totalRevenue,
      totalOrders,
      totalStudents,
      averageOrderValue,
      totalDiscountGiven,
      topFaculties,
      salesByLevel,
      ordersByStatus
    };
  },

  // ==========================================
  // PROVIDER DATA ENGINE & INTEGRATION METHODS
  // ==========================================

  getProviderConfigs(): ProviderIntegrationConfig[] {
    return loadStorage<ProviderIntegrationConfig[]>(STORAGE_KEYS.PROVIDER_CONFIGS, DEFAULT_PROVIDER_CONFIGS);
  },

  getProviderConfig(providerId: string): ProviderIntegrationConfig | undefined {
    const configs = this.getProviderConfigs();
    return configs.find(c => c.providerId === providerId);
  },

  saveProviderConfig(config: ProviderIntegrationConfig): void {
    const configs = this.getProviderConfigs();
    const index = configs.findIndex(c => c.providerId === config.providerId);
    if (index >= 0) {
      configs[index] = { ...config, updatedAt: new Date().toISOString() };
    } else {
      configs.push({ ...config, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    saveStorage(STORAGE_KEYS.PROVIDER_CONFIGS, configs);
  },

  deleteProviderConfig(providerId: string): void {
    const configs = this.getProviderConfigs().filter(c => c.providerId !== providerId);
    saveStorage(STORAGE_KEYS.PROVIDER_CONFIGS, configs);
  },

  getRawRecords(): ProviderRawDataRecord[] {
    return loadStorage<ProviderRawDataRecord[]>(STORAGE_KEYS.RAW_RECORDS, []);
  },

  saveRawRecords(newRecords: ProviderRawDataRecord[]): void {
    const existing = this.getRawRecords();
    const combined = [...newRecords, ...existing].slice(0, 1000); // cap storage
    saveStorage(STORAGE_KEYS.RAW_RECORDS, combined);
  },

  getSyncJobs(): SyncJobRecord[] {
    return loadStorage<SyncJobRecord[]>(STORAGE_KEYS.SYNC_JOBS, []);
  },

  getSyncJob(syncJobId: string): SyncJobRecord | undefined {
    return this.getSyncJobs().find(j => j.syncJobId === syncJobId);
  },

  saveSyncJob(job: SyncJobRecord): void {
    const jobs = this.getSyncJobs();
    const index = jobs.findIndex(j => j.syncJobId === job.syncJobId);
    if (index >= 0) {
      jobs[index] = job;
    } else {
      jobs.unshift(job);
    }
    saveStorage(STORAGE_KEYS.SYNC_JOBS, jobs.slice(0, 200));
  },

  getPriceHistory(): PriceHistoryRecord[] {
    return loadStorage<PriceHistoryRecord[]>(STORAGE_KEYS.PRICE_HISTORY, []);
  },

  savePriceHistory(record: PriceHistoryRecord): void {
    const history = this.getPriceHistory();
    history.unshift(record);
    saveStorage(STORAGE_KEYS.PRICE_HISTORY, history.slice(0, 500));
  },

  approvePriceChange(priceChangeId: string, approvedBy: string): void {
    const history = this.getPriceHistory();
    const item = history.find(h => h.priceChangeId === priceChangeId);
    if (!item) return;

    item.status = 'APPLIED';
    item.approvedBy = approvedBy;
    saveStorage(STORAGE_KEYS.PRICE_HISTORY, history);

    // Apply to catalogue
    if (item.productType === 'combo') {
      const combo = this.getComboById(item.productId);
      if (combo) {
        const discountAmount = Math.max(0, item.newMrp - item.newPartnerPrice);
        const discountPercentage = item.newMrp > 0 ? Math.round((discountAmount / item.newMrp) * 100) : 0;
        this.updateCombo(item.productId, {
          mrp: item.newMrp,
          partnerPrice: item.newPartnerPrice,
          discountAmount,
          discountPercentage,
          lastSyncedAt: new Date().toISOString()
        });
      }
    } else {
      const course = this.getCourseById(item.productId);
      if (course) {
        const discountAmount = Math.max(0, item.newMrp - item.newPartnerPrice);
        const discountPercentage = item.newMrp > 0 ? Math.round((discountAmount / item.newMrp) * 100) : 0;
        this.updateCourse(item.productId, {
          mrp: item.newMrp,
          partnerPrice: item.newPartnerPrice,
          discountAmount,
          discountPercentage,
          lastSyncedAt: new Date().toISOString()
        });
      }
    }
  },

  rejectPriceChange(priceChangeId: string, approvedBy: string, reason: string): void {
    const history = this.getPriceHistory();
    const item = history.find(h => h.priceChangeId === priceChangeId);
    if (!item) return;

    item.status = 'REJECTED';
    item.approvedBy = approvedBy;
    item.rejectedReason = reason;
    saveStorage(STORAGE_KEYS.PRICE_HISTORY, history);
  },

  getAvailabilityHistory(): AvailabilityHistoryRecord[] {
    return loadStorage<AvailabilityHistoryRecord[]>(STORAGE_KEYS.AVAILABILITY_HISTORY, []);
  },

  saveAvailabilityHistory(record: AvailabilityHistoryRecord): void {
    const history = this.getAvailabilityHistory();
    history.unshift(record);
    saveStorage(STORAGE_KEYS.AVAILABILITY_HISTORY, history.slice(0, 500));
  },

  getStagingProducts(): StagingProduct[] {
    return loadStorage<StagingProduct[]>(STORAGE_KEYS.STAGING_PRODUCTS, []);
  },

  saveStagingProduct(product: StagingProduct): void {
    const staging = this.getStagingProducts();
    const index = staging.findIndex(s => s.stagingId === product.stagingId);
    if (index >= 0) {
      staging[index] = product;
    } else {
      staging.unshift(product);
    }
    saveStorage(STORAGE_KEYS.STAGING_PRODUCTS, staging);
  },

  approveStagingProduct(stagingId: string, reviewedBy: string = 'Admin'): void {
    const staging = this.getStagingProducts();
    const item = staging.find(s => s.stagingId === stagingId);
    if (!item) return;

    item.status = 'APPROVED';
    item.reviewedAt = new Date().toISOString();
    item.reviewedBy = reviewedBy;
    saveStorage(STORAGE_KEYS.STAGING_PRODUCTS, staging);

    // Add to actual catalogue
    if (item.productType === 'combo') {
      this.addCombo(item.proposedData as Combo);
    } else {
      this.addCourse(item.proposedData as Course);
    }
  },

  rejectStagingProduct(stagingId: string, reviewedBy: string = 'Admin'): void {
    const staging = this.getStagingProducts();
    const item = staging.find(s => s.stagingId === stagingId);
    if (!item) return;

    item.status = 'REJECTED';
    item.reviewedAt = new Date().toISOString();
    item.reviewedBy = reviewedBy;
    saveStorage(STORAGE_KEYS.STAGING_PRODUCTS, staging);
  },

  getAnomalyAlerts(): CatalogueAnomalyAlert[] {
    return loadStorage<CatalogueAnomalyAlert[]>(STORAGE_KEYS.ANOMALY_ALERTS, []);
  },

  saveAnomalyAlert(alert: CatalogueAnomalyAlert): void {
    const alerts = this.getAnomalyAlerts();
    alerts.unshift(alert);
    saveStorage(STORAGE_KEYS.ANOMALY_ALERTS, alerts.slice(0, 100));
  },

  acknowledgeAnomalyAlert(alertId: string): void {
    const alerts = this.getAnomalyAlerts();
    const target = alerts.find(a => a.alertId === alertId);
    if (target) {
      target.acknowledged = true;
      saveStorage(STORAGE_KEYS.ANOMALY_ALERTS, alerts);
    }
  },

  getForwardingRecords(): ProviderOrderForwardingRecord[] {
    return loadStorage<ProviderOrderForwardingRecord[]>(STORAGE_KEYS.FORWARDING_RECORDS, []);
  },

  saveForwardingRecord(record: ProviderOrderForwardingRecord): void {
    const records = this.getForwardingRecords();
    records.unshift(record);
    saveStorage(STORAGE_KEYS.FORWARDING_RECORDS, records.slice(0, 500));
  },

  updateOrderItemStatus(
    orderId: string, 
    productId: string, 
    status: ItemFulfillmentStatus, 
    activationData?: any
  ): void {
    const orders = this.getOrders();
    const order = orders.find(o => o.orderId === orderId);
    if (!order) return;

    const item = order.items.find(it => it.productId === productId);
    if (item) {
      item.fulfillmentStatus = status;
      if (activationData) {
        if (activationData.serialKey) item.serialKey = activationData.serialKey;
        if (activationData.accessUrl) item.accessUrl = activationData.accessUrl;
      }
    }
    this.updateOrder(order);
  },

  // ==========================================
  // ANNOUNCEMENTS & MARKETPLACE UX (PHASE 6C)
  // ==========================================

  getAnnouncements(): Announcement[] {
    return loadStorage<Announcement[]>(STORAGE_KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
  },

  getActiveAnnouncements(): Announcement[] {
    const list = this.getAnnouncements();
    const now = new Date();
    return list
      .filter(a => {
        if (!a.active) return false;
        if (a.startDate && new Date(a.startDate) > now) return false;
        if (a.endDate && new Date(a.endDate) < now) return false;
        return true;
      })
      .sort((a, b) => (a.priority || 99) - (b.priority || 99));
  },

  saveAnnouncement(announcement: Announcement): void {
    const list = this.getAnnouncements();
    const idx = list.findIndex(a => a.id === announcement.id);
    if (idx >= 0) {
      list[idx] = announcement;
    } else {
      list.push(announcement);
    }
    saveStorage(STORAGE_KEYS.ANNOUNCEMENTS, list);
  },

  deleteAnnouncement(id: string): void {
    const list = this.getAnnouncements().filter(a => a.id !== id);
    saveStorage(STORAGE_KEYS.ANNOUNCEMENTS, list);
  },

  // ==========================================
  // CATEGORIES & SUBJECTS (PHASE 6C)
  // ==========================================

  getCategories(): MarketplaceCategory[] {
    return loadStorage<MarketplaceCategory[]>(STORAGE_KEYS.CATEGORIES, SEED_CATEGORIES);
  },

  getActiveCategories(): MarketplaceCategory[] {
    return this.getCategories()
      .filter(c => c.active)
      .sort((a, b) => (a.order || 99) - (b.order || 99));
  },

  saveCategory(category: MarketplaceCategory): void {
    const list = this.getCategories();
    const idx = list.findIndex(c => c.id === category.id);
    if (idx >= 0) {
      list[idx] = category;
    } else {
      list.push(category);
    }
    saveStorage(STORAGE_KEYS.CATEGORIES, list);
  },

  deleteCategory(id: string): void {
    const list = this.getCategories().filter(c => c.id !== id);
    saveStorage(STORAGE_KEYS.CATEGORIES, list);
  },

  getSubjects(): SubjectConfig[] {
    return loadStorage<SubjectConfig[]>(STORAGE_KEYS.SUBJECTS, SEED_SUBJECTS);
  },

  getFeaturedSubjects(level?: CALevel | 'All'): SubjectConfig[] {
    const list = this.getSubjects().filter(s => s.featured);
    if (!level || level === 'All') return list;
    return list.filter(s => s.level === level);
  },

  saveSubject(subject: SubjectConfig): void {
    const list = this.getSubjects();
    const idx = list.findIndex(s => s.id === subject.id);
    if (idx >= 0) {
      list[idx] = subject;
    } else {
      list.push(subject);
    }
    saveStorage(STORAGE_KEYS.SUBJECTS, list);
  },

  deleteSubject(id: string): void {
    const list = this.getSubjects().filter(s => s.id !== id);
    saveStorage(STORAGE_KEYS.SUBJECTS, list);
  },

  // ==========================================
  // HERO BANNER (PHASE 6C)
  // ==========================================

  getHeroBanner(): HeroBannerConfig {
    return loadStorage<HeroBannerConfig>(STORAGE_KEYS.HERO_BANNER, SEED_HERO_BANNER);
  },

  saveHeroBanner(config: HeroBannerConfig): void {
    saveStorage(STORAGE_KEYS.HERO_BANNER, config);
  },

  // ==========================================
  // DATA-DRIVEN COURSE DISCOVERY ENGINES (PHASE 6C)
  // ==========================================

  getFeaturedCourses(level?: CALevel | 'All', limit?: number): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);
    // Explicit featured first, then sorted by badgeOrder or highest ratings
    const result = filtered
      .filter(c => c.featured || (c.badges && c.badges.includes('Featured')))
      .sort((a, b) => (a.badgeOrder || 99) - (b.badgeOrder || 99));
    return limit ? result.slice(0, limit) : result;
  },

  getPopularCourses(level?: CALevel | 'All', limit?: number): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const orders = this.getOrders();
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);

    // Calculate actual enrollments/purchases per course from orders
    const orderCountMap: Record<string, number> = {};
    orders.forEach(o => {
      o.items?.forEach(it => {
        if (it.productId) {
          orderCountMap[it.productId] = (orderCountMap[it.productId] || 0) + 1;
        }
      });
    });

    // Score = orders * 3 + rating * 2 + reviewsCount
    const result = [...filtered].sort((a, b) => {
      const scoreA = (orderCountMap[a.courseId] || 0) * 3 + (a.averageRating || 4.5) * 2 + (a.reviewsCount || 0);
      const scoreB = (orderCountMap[b.courseId] || 0) * 3 + (b.averageRating || 4.5) * 2 + (b.reviewsCount || 0);
      return scoreB - scoreA;
    });
    return limit ? result.slice(0, limit) : result;
  },

  getBestValueCourses(level?: CALevel | 'All', limit?: number): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);

    // Calculate factual value: discount % + validity bonus (months) + rating
    const result = [...filtered].sort((a, b) => {
      const discountScoreA = a.discountPercentage || 0;
      const discountScoreB = b.discountPercentage || 0;
      const ratingScoreA = (a.averageRating || 4.5) * 5;
      const ratingScoreB = (b.averageRating || 4.5) * 5;
      return (discountScoreB + ratingScoreB) - (discountScoreA + ratingScoreA);
    });
    return limit ? result.slice(0, limit) : result;
  },

  getRecentPriceDrops(level?: CALevel | 'All', limit?: number): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);
    const result = [...filtered]
      .filter(c => c.discountPercentage >= 20 || (c.oldPartnerPrice && c.oldPartnerPrice > c.partnerPrice))
      .sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
    return limit ? result.slice(0, limit) : result;
  },

  getTopDiscountCourses(level?: CALevel | 'All', limit?: number): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);
    const result = [...filtered].sort((a, b) => (b.discountPercentage || 0) - (a.discountPercentage || 0));
    return limit ? result.slice(0, limit) : result;
  },

  getUpcomingBatches(level?: CALevel | 'All'): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);
    return filtered.filter(c => 
      c.availability === 'Coming Soon' || 
      c.attempt?.toLowerCase().includes('2027') ||
      c.tags?.includes('Coming Soon')
    );
  },

  getNewlyAddedCourses(level?: CALevel | 'All'): Course[] {
    const courses = this.getCourses().filter(c => c.active !== false);
    const filtered = (!level || level === 'All') ? courses : courses.filter(c => c.level === level);
    return [...filtered].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  },

  getRelatedCourses(courseId: string, limit: number = 4): Course[] {
    const current = this.getCourseById(courseId);
    if (!current) return [];
    const all = this.getCourses().filter(c => c.courseId !== courseId && c.active !== false);

    // Score similarity: Same Subject (10), Same Faculty (8), Same Level (5), Same Attempt (3)
    return [...all]
      .map(c => {
        let score = 0;
        if (c.subject === current.subject) score += 10;
        if (c.facultyId === current.facultyId) score += 8;
        if (c.level === current.level) score += 5;
        if (c.attempt === current.attempt) score += 3;
        return { course: c, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.course);
  },

  getCombosForCourse(courseId: string): Combo[] {
    const course = this.getCourseById(courseId);
    if (!course) return [];
    const allCombos = this.getCombos().filter(c => c.active !== false);

    return allCombos.filter(cb => 
      cb.includedCourses?.includes(courseId) ||
      cb.subjects?.some(s => s.toLowerCase().includes(course.subject.toLowerCase())) ||
      cb.facultyId === course.facultyId
    );
  },

  getComplementaryCourses(courseId: string, limit: number = 3): Course[] {
    const current = this.getCourseById(courseId);
    if (!current) return [];
    const all = this.getCourses().filter(c => c.courseId !== courseId && c.level === current.level && c.subject !== current.subject && c.active !== false);
    return all.slice(0, limit);
  },

  getPriceDropInfo(productId: string): { dropped: boolean; previousPrice?: number; dropPercent?: number } {
    const history = this.getPriceHistory().filter(h => h.productId === productId && h.status === 'APPLIED');
    if (history.length === 0) return { dropped: false };
    const latest = history[0];
    if (latest.oldPartnerPrice > latest.newPartnerPrice) {
      const drop = latest.oldPartnerPrice - latest.newPartnerPrice;
      const dropPercent = Math.round((drop / latest.oldPartnerPrice) * 100);
      return { dropped: true, previousPrice: latest.oldPartnerPrice, dropPercent };
    }
    return { dropped: false };
  },

  // ==========================================
  // PHASE 6C PART 2: CONTENT & MARKETING
  // ==========================================

  // --- UPDATES ---
  getUpdates(status: 'DRAFT' | 'PUBLISHED' | 'ALL' = 'PUBLISHED'): UpdateItem[] {
    const raw = getStored<UpdateItem[]>(STORAGE_KEYS.UPDATES, SEED_UPDATES);
    if (status === 'ALL') return raw;
    return raw.filter(u => u.status === status);
  },

  getUpdateBySlug(slug: string): UpdateItem | undefined {
    return this.getUpdates('ALL').find(u => u.slug === slug);
  },

  getUpdateById(id: string): UpdateItem | undefined {
    return this.getUpdates('ALL').find(u => u.id === id);
  },

  saveUpdate(item: UpdateItem): void {
    const all = this.getUpdates('ALL');
    const idx = all.findIndex(u => u.id === item.id);
    if (idx >= 0) {
      all[idx] = { ...item, updatedAt: new Date().toISOString() };
    } else {
      all.unshift({ ...item, createdAt: new Date().toISOString() });
    }
    setStored(STORAGE_KEYS.UPDATES, all);
    notifyListeners();
  },

  deleteUpdate(id: string): void {
    const all = this.getUpdates('ALL').filter(u => u.id !== id);
    setStored(STORAGE_KEYS.UPDATES, all);
    notifyListeners();
  },

  // --- RESOURCES ---
  getResources(category?: string, level?: string, status: 'DRAFT' | 'PUBLISHED' | 'ALL' = 'PUBLISHED'): ResourceArticle[] {
    let raw = getStored<ResourceArticle[]>(STORAGE_KEYS.RESOURCES, SEED_RESOURCES);
    if (status !== 'ALL') {
      raw = raw.filter(r => r.status === status);
    }
    if (category && category !== 'All') {
      raw = raw.filter(r => r.category === category);
    }
    if (level && level !== 'All') {
      raw = raw.filter(r => r.level === level || r.level === 'All');
    }
    return raw;
  },

  getResourceBySlug(slug: string): ResourceArticle | undefined {
    return this.getResources(undefined, undefined, 'ALL').find(r => r.slug === slug);
  },

  getResourceById(id: string): ResourceArticle | undefined {
    return this.getResources(undefined, undefined, 'ALL').find(r => r.id === id);
  },

  saveResource(item: ResourceArticle): void {
    const all = this.getResources(undefined, undefined, 'ALL');
    const idx = all.findIndex(r => r.id === item.id);
    if (idx >= 0) {
      all[idx] = { ...item, updatedAt: new Date().toISOString() };
    } else {
      all.unshift({ ...item, createdAt: new Date().toISOString() });
    }
    setStored(STORAGE_KEYS.RESOURCES, all);
    notifyListeners();
  },

  deleteResource(id: string): void {
    const all = this.getResources(undefined, undefined, 'ALL').filter(r => r.id !== id);
    setStored(STORAGE_KEYS.RESOURCES, all);
    notifyListeners();
  },

  // --- TRUST POINTS ---
  getTrustPoints(onlyActive: boolean = true): TrustPoint[] {
    const list = getStored<TrustPoint[]>(STORAGE_KEYS.TRUST_POINTS, SEED_TRUST_POINTS);
    const filtered = onlyActive ? list.filter(t => t.active) : list;
    return filtered.sort((a, b) => a.order - b.order);
  },

  saveTrustPoint(point: TrustPoint): void {
    const all = this.getTrustPoints(false);
    const idx = all.findIndex(t => t.id === point.id);
    if (idx >= 0) {
      all[idx] = point;
    } else {
      all.push(point);
    }
    setStored(STORAGE_KEYS.TRUST_POINTS, all);
    notifyListeners();
  },

  deleteTrustPoint(id: string): void {
    const all = this.getTrustPoints(false).filter(t => t.id !== id);
    setStored(STORAGE_KEYS.TRUST_POINTS, all);
    notifyListeners();
  },

  // --- HOW IT WORKS ---
  getHowItWorksSteps(onlyActive: boolean = true): HowItWorksStep[] {
    const list = getStored<HowItWorksStep[]>(STORAGE_KEYS.HOW_IT_WORKS, SEED_HOW_IT_WORKS);
    const filtered = onlyActive ? list.filter(s => s.active) : list;
    return filtered.sort((a, b) => a.stepNumber - b.stepNumber);
  },

  saveHowItWorksStep(step: HowItWorksStep): void {
    const all = this.getHowItWorksSteps(false);
    const idx = all.findIndex(s => s.stepNumber === step.stepNumber);
    if (idx >= 0) {
      all[idx] = step;
    } else {
      all.push(step);
    }
    setStored(STORAGE_KEYS.HOW_IT_WORKS, all);
    notifyListeners();
  },

  // --- TESTIMONIALS ---
  getTestimonials(onlyApproved: boolean = true): StudentTestimonial[] {
    const list = getStored<StudentTestimonial[]>(STORAGE_KEYS.TESTIMONIALS, SEED_TESTIMONIALS);
    if (onlyApproved) {
      return list.filter(t => t.status === 'APPROVED').sort((a, b) => a.order - b.order);
    }
    return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  saveTestimonial(testimonial: StudentTestimonial): void {
    const all = this.getTestimonials(false);
    const idx = all.findIndex(t => t.id === testimonial.id);
    if (idx >= 0) {
      all[idx] = testimonial;
    } else {
      all.unshift(testimonial);
    }
    setStored(STORAGE_KEYS.TESTIMONIALS, all);
    notifyListeners();
  },

  updateTestimonialStatus(id: string, status: 'PENDING' | 'APPROVED' | 'REJECTED', featured?: boolean): void {
    const all = this.getTestimonials(false);
    const idx = all.findIndex(t => t.id === id);
    if (idx >= 0) {
      all[idx].status = status;
      if (featured !== undefined) all[idx].featured = featured;
      setStored(STORAGE_KEYS.TESTIMONIALS, all);
      notifyListeners();
    }
  },

  deleteTestimonial(id: string): void {
    const all = this.getTestimonials(false).filter(t => t.id !== id);
    setStored(STORAGE_KEYS.TESTIMONIALS, all);
    notifyListeners();
  },

  // --- FAQS ---
  getFaqs(category: FaqCategory | 'All' = 'All', onlyActive: boolean = true): FaqItem[] {
    let list = getStored<FaqItem[]>(STORAGE_KEYS.FAQS, SEED_FAQS);
    if (onlyActive) {
      list = list.filter(f => f.active);
    }
    if (category !== 'All') {
      list = list.filter(f => f.category === category);
    }
    return list.sort((a, b) => a.order - b.order);
  },

  saveFaq(faq: FaqItem): void {
    const all = this.getFaqs('All', false);
    const idx = all.findIndex(f => f.id === faq.id);
    if (idx >= 0) {
      all[idx] = faq;
    } else {
      all.push(faq);
    }
    setStored(STORAGE_KEYS.FAQS, all);
    notifyListeners();
  },

  deleteFaq(id: string): void {
    const all = this.getFaqs('All', false).filter(f => f.id !== id);
    setStored(STORAGE_KEYS.FAQS, all);
    notifyListeners();
  },

  reorderFaqs(faqs: FaqItem[]): void {
    const updated = faqs.map((f, i) => ({ ...f, order: i + 1 }));
    setStored(STORAGE_KEYS.FAQS, updated);
    notifyListeners();
  },

  // --- OFFERS ---
  getOffers(onlyActive: boolean = true): PromoOffer[] {
    const list = getStored<PromoOffer[]>(STORAGE_KEYS.PROMO_OFFERS, SEED_PROMO_OFFERS);
    if (!onlyActive) return list.sort((a, b) => a.priority - b.priority);
    const today = new Date().toISOString().split('T')[0];
    return list.filter(o => o.active && o.startDate <= today && o.endDate >= today)
               .sort((a, b) => a.priority - b.priority);
  },

  saveOffer(offer: PromoOffer): void {
    const all = this.getOffers(false);
    const idx = all.findIndex(o => o.id === offer.id);
    if (idx >= 0) {
      all[idx] = offer;
    } else {
      all.push(offer);
    }
    setStored(STORAGE_KEYS.PROMO_OFFERS, all);
    notifyListeners();
  },

  deleteOffer(id: string): void {
    const all = this.getOffers(false).filter(o => o.id !== id);
    setStored(STORAGE_KEYS.PROMO_OFFERS, all);
    notifyListeners();
  },

  // --- NEWSLETTER ---
  subscribeNewsletter(email: string, categories: string[] = ['All Updates']): { success: boolean; message: string } {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, message: 'Please enter a valid email address.' };
    }
    const subscribers = getStored<NewsletterSubscriber[]>(STORAGE_KEYS.NEWSLETTER, []);
    const existing = subscribers.find(s => s.email === cleanEmail);
    if (existing) {
      if (existing.active) {
        return { success: true, message: 'You are already subscribed to CA Course Hub updates!' };
      } else {
        existing.active = true;
        existing.subscribedAt = new Date().toISOString();
        setStored(STORAGE_KEYS.NEWSLETTER, subscribers);
        return { success: true, message: 'Subscription successfully reactivated!' };
      }
    }
    subscribers.unshift({
      id: 'sub_' + Math.random().toString(36).substr(2, 9),
      email: cleanEmail,
      categories,
      subscribedAt: new Date().toISOString(),
      active: true
    });
    setStored(STORAGE_KEYS.NEWSLETTER, subscribers);
    return { success: true, message: 'Thank you for subscribing! You will receive verified exam & batch updates.' };
  },

  getNewsletterSubscribers(): NewsletterSubscriber[] {
    return getStored<NewsletterSubscriber[]>(STORAGE_KEYS.NEWSLETTER, []);
  },

  // --- LEGAL PAGES ---
  getLegalPage(slug: string): LegalPageContent | undefined {
    const pages = getStored<LegalPageContent[]>(STORAGE_KEYS.LEGAL_PAGES, SEED_LEGAL_PAGES);
    return pages.find(p => p.slug === slug);
  },

  getAllLegalPages(): LegalPageContent[] {
    return getStored<LegalPageContent[]>(STORAGE_KEYS.LEGAL_PAGES, SEED_LEGAL_PAGES);
  },

  saveLegalPage(page: LegalPageContent): void {
    const pages = this.getAllLegalPages();
    const idx = pages.findIndex(p => p.slug === page.slug);
    if (idx >= 0) {
      pages[idx] = { ...page, lastUpdated: new Date().toISOString().split('T')[0] };
    } else {
      pages.push(page);
    }
    setStored(STORAGE_KEYS.LEGAL_PAGES, pages);
    notifyListeners();
  },

  // --- HOMEPAGE SECTIONS CONFIG ---
  getHomepageSections(): HomepageSectionConfig[] {
    const list = getStored<HomepageSectionConfig[]>(STORAGE_KEYS.HOMEPAGE_SECTIONS, SEED_HOMEPAGE_SECTIONS);
    return list.sort((a, b) => a.order - b.order);
  },

  saveHomepageSections(sections: HomepageSectionConfig[]): void {
    setStored(STORAGE_KEYS.HOMEPAGE_SECTIONS, sections);
    notifyListeners();
  },

  updateHomepageSection(id: string, updates: Partial<HomepageSectionConfig>): void {
    const list = this.getHomepageSections();
    const idx = list.findIndex(s => s.id === id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...updates };
      setStored(STORAGE_KEYS.HOMEPAGE_SECTIONS, list);
      notifyListeners();
    }
  },

  // --- SEO CONFIGS ---
  getSeoConfig(pageKey: string): SeoConfig | undefined {
    const configs = getStored<SeoConfig[]>(STORAGE_KEYS.SEO_CONFIGS, SEED_SEO_CONFIGS);
    return configs.find(c => c.pageKey === pageKey);
  },

  getAllSeoConfigs(): SeoConfig[] {
    return getStored<SeoConfig[]>(STORAGE_KEYS.SEO_CONFIGS, SEED_SEO_CONFIGS);
  },

  saveSeoConfig(config: SeoConfig): void {
    const configs = this.getAllSeoConfigs();
    const idx = configs.findIndex(c => c.pageKey === config.pageKey);
    if (idx >= 0) {
      configs[idx] = config;
    } else {
      configs.push(config);
    }
    setStored(STORAGE_KEYS.SEO_CONFIGS, configs);
    notifyListeners();
  },

  // --- MEDIA LIBRARY ---
  getMediaItems(): MediaItem[] {
    const seedMedia: MediaItem[] = [
      {
        id: 'med_1',
        name: 'Hero Study Banner',
        url: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80',
        sizeBytes: 345000,
        mimeType: 'image/jpeg',
        uploadedAt: '2026-08-01T10:00:00.000Z',
        usedInCount: 2,
        usedIn: ['Homepage Hero', 'Promo Offer Final']
      },
      {
        id: 'med_2',
        name: 'Exam Schedule Desk',
        url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
        sizeBytes: 289000,
        mimeType: 'image/jpeg',
        uploadedAt: '2026-08-05T12:00:00.000Z',
        usedInCount: 1,
        usedIn: ['Latest Update ICAI Schedule']
      },
      {
        id: 'med_3',
        name: 'Classroom & Notes',
        url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
        sizeBytes: 312000,
        mimeType: 'image/jpeg',
        uploadedAt: '2026-08-10T09:00:00.000Z',
        usedInCount: 1,
        usedIn: ['Resource 9-Month Plan']
      }
    ];
    return getStored<MediaItem[]>(STORAGE_KEYS.MEDIA_ITEMS, seedMedia);
  },

  addMediaItem(item: MediaItem): void {
    const all = this.getMediaItems();
    all.unshift(item);
    setStored(STORAGE_KEYS.MEDIA_ITEMS, all);
    notifyListeners();
  },

  deleteMediaItem(id: string): { success: boolean; warning?: string } {
    const all = this.getMediaItems();
    const item = all.find(m => m.id === id);
    if (item && item.usedInCount && item.usedInCount > 0) {
      return { success: false, warning: `This media item is actively used in ${item.usedInCount} places (${item.usedIn?.join(', ')}). Please replace references before deleting.` };
    }
    const filtered = all.filter(m => m.id !== id);
    setStored(STORAGE_KEYS.MEDIA_ITEMS, filtered);
    notifyListeners();
    return { success: true };
  },

  // --- ANALYTICS ---
  trackEvent(eventName: string, payload?: Record<string, any>, studentId?: string): void {
    const events = getStored<AnalyticsEvent[]>(STORAGE_KEYS.ANALYTICS_EVENTS, []);
    const event: AnalyticsEvent = {
      id: 'evt_' + Math.random().toString(36).substr(2, 9),
      eventName,
      payload,
      studentId,
      timestamp: new Date().toISOString()
    };
    events.unshift(event);
    if (events.length > 500) events.pop();
    setStored(STORAGE_KEYS.ANALYTICS_EVENTS, events);
  },

  getAnalyticsEvents(limit: number = 50): AnalyticsEvent[] {
    const events = getStored<AnalyticsEvent[]>(STORAGE_KEYS.ANALYTICS_EVENTS, []);
    return events.slice(0, limit);
  },

  // --- CONVENIENCE ALIASES FOR CMS ADMINS ---
  createFaq(faq: FaqItem): void {
    this.saveFaq(faq);
  },

  updateFaq(faq: FaqItem): void {
    this.saveFaq(faq);
  },

  createOffer(offer: PromoOffer): void {
    this.saveOffer(offer);
  },

  updateOffer(offer: PromoOffer): void {
    this.saveOffer(offer);
  },

  getMedia(): MediaItem[] {
    return this.getMediaItems();
  },

  addMedia(item: Partial<MediaItem> & { url: string; title?: string; name?: string }): MediaItem {
    const fullItem: MediaItem = {
      id: item.id || `med_${Date.now()}`,
      name: item.name || item.title || 'Uploaded Asset',
      url: item.url,
      sizeBytes: item.sizeBytes || 250000,
      mimeType: item.mimeType || 'image/jpeg',
      folder: (item as any).folder || 'banners',
      uploadedAt: new Date().toISOString(),
      usedInCount: 0,
      usedIn: []
    };
    this.addMediaItem(fullItem);
    return fullItem;
  },

  saveTestimonials(list: StudentTestimonial[]): void {
    setStored(STORAGE_KEYS.TESTIMONIALS, list);
    notifyListeners();
  },

  getSeoConfigs(): SeoConfig[] {
    return this.getAllSeoConfigs();
  },

  saveSeoConfigs(configs: SeoConfig[]): void {
    setStored(STORAGE_KEYS.SEO_CONFIGS, configs);
    notifyListeners();
  },

  logAnalyticsEvent(eventType: string, metadata?: Record<string, any>): void {
    this.trackEvent(eventType, metadata);
  },

  // ==========================================
  // PHASE 7: SUPPORT TICKETS SYSTEM
  // ==========================================
  getSupportTickets(): SupportTicket[] {
    return loadStorage<SupportTicket[]>(STORAGE_KEYS.TICKETS, SEED_SUPPORT_TICKETS);
  },

  getSupportTicketById(id: string): SupportTicket | undefined {
    return this.getSupportTickets().find(t => t.id === id || t.ticketNumber === id);
  },

  getStudentTickets(studentIdOrEmail: string): SupportTicket[] {
    const term = studentIdOrEmail.toLowerCase();
    return this.getSupportTickets().filter(t => 
      t.studentId.toLowerCase() === term || 
      t.studentEmail.toLowerCase() === term
    );
  },

  saveSupportTickets(tickets: SupportTicket[]): void {
    setStored(STORAGE_KEYS.TICKETS, tickets);
    notifyListeners();
  },

  createSupportTicket(
    data: {
      studentId: string;
      studentName: string;
      studentEmail: string;
      studentPhone?: string;
      orderId?: string;
      category: TicketCategory;
      priority?: TicketPriority;
      subject: string;
      description: string;
    },
    initialMessage?: string
  ): SupportTicket {
    const list = this.getSupportTickets();
    const ticketNumber = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date().toISOString();
    
    const messages: TicketMessage[] = [];
    if (initialMessage || data.description) {
      messages.push({
        id: `msg_${Date.now()}_1`,
        senderId: data.studentId,
        senderName: data.studentName,
        senderRole: 'student',
        message: initialMessage || data.description,
        timestamp: now
      });
    }

    const newTicket: SupportTicket = {
      id: `tkt_${Date.now()}`,
      ticketNumber,
      studentId: data.studentId,
      studentName: data.studentName,
      studentEmail: data.studentEmail,
      studentPhone: data.studentPhone,
      orderId: data.orderId,
      category: data.category,
      priority: data.priority || 'MEDIUM',
      status: 'OPEN',
      subject: data.subject,
      description: data.description,
      messages,
      createdAt: now,
      updatedAt: now
    };

    list.unshift(newTicket);
    this.saveSupportTickets(list);

    AuditService.logAudit({
      actorId: data.studentId,
      actorRole: 'student',
      actorName: data.studentName,
      action: 'ticket_created',
      resourceType: 'user',
      resourceId: newTicket.id,
      details: { ticketNumber, category: data.category, subject: data.subject }
    });

    return newTicket;
  },

  addTicketMessage(
    ticketId: string,
    msg: {
      senderId: string;
      senderName: string;
      senderRole: 'student' | 'admin' | 'support';
      message: string;
      isInternalNote?: boolean;
      attachments?: string[];
    }
  ): SupportTicket | null {
    const list = this.getSupportTickets();
    const idx = list.findIndex(t => t.id === ticketId || t.ticketNumber === ticketId);
    if (idx === -1) return null;

    const ticket = { ...list[idx] };
    const now = new Date().toISOString();
    const newMessage: TicketMessage = {
      id: `msg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      senderId: msg.senderId,
      senderName: msg.senderName,
      senderRole: msg.senderRole,
      message: msg.message,
      isInternalNote: msg.isInternalNote,
      attachments: msg.attachments,
      timestamp: now
    };

    ticket.messages = [...ticket.messages, newMessage];
    ticket.updatedAt = now;

    // Automatically update status based on sender
    if (msg.senderRole === 'student') {
      if (ticket.status === 'WAITING_FOR_STUDENT' || ticket.status === 'RESOLVED') {
        ticket.status = 'IN_PROGRESS';
      }
    } else if (!msg.isInternalNote) {
      if (ticket.status === 'OPEN') {
        ticket.status = 'IN_PROGRESS';
      }
    }

    list[idx] = ticket;
    this.saveSupportTickets(list);
    return ticket;
  },

  updateTicketStatus(
    ticketId: string,
    status: TicketStatus,
    assignedAdminId?: string,
    assignedAdminName?: string
  ): SupportTicket | null {
    const list = this.getSupportTickets();
    const idx = list.findIndex(t => t.id === ticketId || t.ticketNumber === ticketId);
    if (idx === -1) return null;

    const ticket = { ...list[idx] };
    ticket.status = status;
    ticket.updatedAt = new Date().toISOString();
    if (assignedAdminId) ticket.assignedAdminId = assignedAdminId;
    if (assignedAdminName) ticket.assignedAdminName = assignedAdminName;
    if (status === 'RESOLVED' || status === 'CLOSED') {
      ticket.resolvedAt = new Date().toISOString();
    }

    list[idx] = ticket;
    this.saveSupportTickets(list);

    AuditService.logAudit({
      actorId: assignedAdminId || 'admin',
      actorRole: 'admin',
      actorName: assignedAdminName || 'Admin User',
      action: 'ticket_status_updated',
      resourceType: 'user',
      resourceId: ticket.id,
      details: { status, ticketNumber: ticket.ticketNumber }
    });

    return ticket;
  },

  updateTicketPriority(ticketId: string, priority: TicketPriority): SupportTicket | null {
    const list = this.getSupportTickets();
    const idx = list.findIndex(t => t.id === ticketId);
    if (idx === -1) return null;

    list[idx].priority = priority;
    list[idx].updatedAt = new Date().toISOString();
    this.saveSupportTickets(list);
    return list[idx];
  },

  // ==========================================
  // PHASE 7: REFUNDS MANAGEMENT
  // ==========================================
  getRefundRequests(): RefundRequest[] {
    return loadStorage<RefundRequest[]>(STORAGE_KEYS.REFUNDS, SEED_REFUND_REQUESTS);
  },

  getRefundRequestById(id: string): RefundRequest | undefined {
    return this.getRefundRequests().find(r => r.id === id || r.orderId === id);
  },

  getStudentRefunds(studentIdOrEmail: string): RefundRequest[] {
    const term = studentIdOrEmail.toLowerCase();
    return this.getRefundRequests().filter(r => 
      r.studentId.toLowerCase() === term || 
      r.studentEmail.toLowerCase() === term
    );
  },

  saveRefundRequests(refunds: RefundRequest[]): void {
    setStored(STORAGE_KEYS.REFUNDS, refunds);
    notifyListeners();
  },

  createRefundRequest(req: {
    orderId: string;
    studentId: string;
    studentName: string;
    studentEmail: string;
    studentPhone?: string;
    amount: number;
    reason: string;
    bankDetailsOrUpi?: string;
  }): RefundRequest {
    const list = this.getRefundRequests();
    const now = new Date().toISOString();
    const newReq: RefundRequest = {
      id: `ref_${Date.now()}`,
      orderId: req.orderId,
      studentId: req.studentId,
      studentName: req.studentName,
      studentEmail: req.studentEmail,
      studentPhone: req.studentPhone,
      amount: req.amount,
      reason: req.reason,
      status: 'REQUESTED',
      bankDetailsOrUpi: req.bankDetailsOrUpi,
      requestedAt: now,
      updatedAt: now
    };

    list.unshift(newReq);
    this.saveRefundRequests(list);

    // Update order refund status
    const orders = this.getOrders();
    const ordIdx = orders.findIndex(o => o.orderId === req.orderId);
    if (ordIdx !== -1) {
      orders[ordIdx].refundStatus = 'REQUESTED';
      orders[ordIdx].refundAmount = req.amount;
      orders[ordIdx].refundReason = req.reason;
      orders[ordIdx].refundInitiatedAt = now;
      this.saveOrders(orders);
    }

    AuditService.logAudit({
      actorId: req.studentId,
      actorRole: 'student',
      actorName: req.studentName,
      action: 'refund_requested',
      resourceType: 'refund',
      resourceId: newReq.id,
      details: { orderId: req.orderId, amount: req.amount, reason: req.reason }
    });

    return newReq;
  },

  updateRefundStatus(
    id: string,
    status: DetailedRefundStatus,
    adminNotes?: string,
    rejectedReason?: string,
    refundReference?: string
  ): RefundRequest | null {
    const list = this.getRefundRequests();
    const idx = list.findIndex(r => r.id === id || r.orderId === id);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const refund = { ...list[idx] };
    refund.status = status;
    refund.updatedAt = now;
    if (adminNotes !== undefined) refund.adminNotes = adminNotes;
    if (rejectedReason !== undefined) refund.rejectedReason = rejectedReason;
    if (refundReference !== undefined) refund.refundReference = refundReference;
    if (status === 'COMPLETED') refund.processedAt = now;

    list[idx] = refund;
    this.saveRefundRequests(list);

    // Sync status with parent order
    const orders = this.getOrders();
    const ordIdx = orders.findIndex(o => o.orderId === refund.orderId);
    if (ordIdx !== -1) {
      if (status === 'COMPLETED') {
        orders[ordIdx].refundStatus = 'COMPLETED';
        orders[ordIdx].status = 'REFUNDED';
        orders[ordIdx].refundCompletedAt = now;
      } else if (status === 'REJECTED') {
        orders[ordIdx].refundStatus = 'REJECTED';
      } else if (status === 'APPROVED' || status === 'PROCESSING') {
        orders[ordIdx].refundStatus = 'PROCESSING';
      }
      this.saveOrders(orders);
    }

    AuditService.logAudit({
      actorId: 'admin',
      actorRole: 'admin',
      action: 'refund_status_updated',
      resourceType: 'refund',
      resourceId: refund.id,
      details: { status, orderId: refund.orderId, amount: refund.amount, refundReference }
    });

    return refund;
  },

  // ==========================================
  // PHASE 7: ADMIN USERS & RBAC
  // ==========================================
  getAdminUsers(): AdminUser[] {
    return loadStorage<AdminUser[]>(STORAGE_KEYS.ADMIN_USERS, SEED_ADMIN_USERS);
  },

  getAdminUserById(id: string): AdminUser | undefined {
    return this.getAdminUsers().find(a => a.id === id || a.email.toLowerCase() === id.toLowerCase());
  },

  saveAdminUsers(admins: AdminUser[]): void {
    setStored(STORAGE_KEYS.ADMIN_USERS, admins);
    notifyListeners();
  },

  createAdminUser(data: Omit<AdminUser, 'id' | 'createdAt'>): AdminUser {
    const list = this.getAdminUsers();
    const newAdmin: AdminUser = {
      ...data,
      id: `adm_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    list.push(newAdmin);
    this.saveAdminUsers(list);

    AuditService.logAudit({
      actorId: 'super_admin',
      actorRole: 'admin',
      action: 'admin_user_created',
      resourceType: 'user',
      resourceId: newAdmin.id,
      details: { name: newAdmin.name, email: newAdmin.email, role: newAdmin.role }
    });

    return newAdmin;
  },

  updateAdminUser(id: string, updates: Partial<AdminUser>): AdminUser | null {
    const list = this.getAdminUsers();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return null;

    list[idx] = { ...list[idx], ...updates };
    this.saveAdminUsers(list);

    AuditService.logAudit({
      actorId: 'super_admin',
      actorRole: 'admin',
      action: 'admin_user_updated',
      resourceType: 'user',
      resourceId: id,
      details: updates
    });

    return list[idx];
  },

  deleteAdminUser(id: string): boolean {
    const list = this.getAdminUsers();
    const filtered = list.filter(a => a.id !== id);
    if (filtered.length === list.length) return false;
    this.saveAdminUsers(filtered);

    AuditService.logAudit({
      actorId: 'super_admin',
      actorRole: 'admin',
      action: 'admin_user_deleted',
      resourceType: 'user',
      resourceId: id,
      details: {}
    });

    return true;
  },

  // ==========================================
  // PHASE 7: PROVIDER SETTLEMENTS
  // ==========================================
  getProviderSettlements(): ProviderSettlementRecord[] {
    return loadStorage<ProviderSettlementRecord[]>(STORAGE_KEYS.PROVIDER_SETTLEMENTS, SEED_PROVIDER_SETTLEMENTS);
  },

  saveProviderSettlements(settlements: ProviderSettlementRecord[]): void {
    setStored(STORAGE_KEYS.PROVIDER_SETTLEMENTS, settlements);
    notifyListeners();
  },

  recordProviderSettlement(data: Omit<ProviderSettlementRecord, 'id'>): ProviderSettlementRecord {
    const list = this.getProviderSettlements();
    const newRecord: ProviderSettlementRecord = {
      ...data,
      id: `set_${Date.now()}`
    };
    list.unshift(newRecord);
    this.saveProviderSettlements(list);

    AuditService.logAudit({
      actorId: 'finance_manager',
      actorRole: 'admin',
      action: 'provider_settlement_recorded',
      resourceType: 'provider',
      resourceId: data.providerId,
      details: { providerName: data.providerName, period: data.period, amountPaid: data.amountPaid, status: data.status }
    });

    return newRecord;
  },

  updateProviderSettlement(id: string, updates: Partial<ProviderSettlementRecord>): ProviderSettlementRecord | null {
    const list = this.getProviderSettlements();
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;

    list[idx] = { ...list[idx], ...updates };
    this.saveProviderSettlements(list);
    return list[idx];
  },

  // ==========================================
  // PHASE 7: BANNERS & NAVIGATION
  // ==========================================
  getBanners(): BannerItem[] {
    return loadStorage<BannerItem[]>(STORAGE_KEYS.BANNERS, SEED_BANNERS);
  },

  saveBanners(banners: BannerItem[]): void {
    setStored(STORAGE_KEYS.BANNERS, banners);
    notifyListeners();
  },

  addBanner(banner: Omit<BannerItem, 'id' | 'createdAt'>): BannerItem {
    const list = this.getBanners();
    const newBanner: BannerItem = {
      ...banner,
      id: `ban_${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    list.push(newBanner);
    this.saveBanners(list);
    return newBanner;
  },

  updateBanner(id: string, updates: Partial<BannerItem>): BannerItem | null {
    const list = this.getBanners();
    const idx = list.findIndex(b => b.id === id);
    if (idx === -1) return null;

    list[idx] = { ...list[idx], ...updates };
    this.saveBanners(list);
    return list[idx];
  },

  deleteBanner(id: string): boolean {
    const list = this.getBanners();
    const filtered = list.filter(b => b.id !== id);
    if (filtered.length === list.length) return false;
    this.saveBanners(filtered);
    return true;
  },

  getNavigationConfig(): NavigationConfig {
    return loadStorage<NavigationConfig>(STORAGE_KEYS.NAVIGATION_CONFIG, SEED_NAVIGATION_CONFIG);
  },

  saveNavigationConfig(config: NavigationConfig): void {
    setStored(STORAGE_KEYS.NAVIGATION_CONFIG, config);
    notifyListeners();
  },

  // ==========================================
  // PHASE 7: STUDENT DIRECTORY & OPERATIONS
  // ==========================================
  getAllStudents(): {
    id: string;
    name: string;
    email: string;
    phone?: string;
    totalOrders: number;
    totalSpent: number;
    activeCourses: number;
    lastOrderDate?: string;
    status: 'ACTIVE' | 'DISABLED';
    city?: string;
    address?: string;
    createdAt: string;
  }[] {
    const orders = this.getOrders();
    const studentMap = new Map<string, {
      id: string;
      name: string;
      email: string;
      phone?: string;
      totalOrders: number;
      totalSpent: number;
      activeCourses: number;
      lastOrderDate?: string;
      status: 'ACTIVE' | 'DISABLED';
      city?: string;
      address?: string;
      createdAt: string;
    }>();

    // Aggregate from orders
    orders.forEach(o => {
      const email = (o.studentEmail || o.email || 'student@example.com').toLowerCase();
      const existing = studentMap.get(email);
      const orderAmount = o.finalPayableAmount || o.totalPartnerPrice || 0;
      const isPaid = o.payment?.paymentStatus === 'PAID' || o.status === 'PAID' || o.status === 'COMPLETED' || o.status === 'ORDER_CONFIRMED';
      const activeCount = (o.status === 'COURSE_ACTIVATED' || o.status === 'COMPLETED' || o.status === 'Key Sent') ? o.items.length : 0;
      const addr = typeof o.shippingAddress === 'string' ? o.shippingAddress : (o.shippingAddress?.address || '');
      const city = typeof o.shippingAddress === 'object' ? o.shippingAddress.city : (o.city || '');

      if (!existing) {
        studentMap.set(email, {
          id: o.studentId || `std_${email.replace(/[^a-zA-Z0-9]/g, '_')}`,
          name: o.studentName || 'Student',
          email: email,
          phone: o.studentMobile || o.mobile || '',
          totalOrders: 1,
          totalSpent: isPaid ? orderAmount : 0,
          activeCourses: activeCount,
          lastOrderDate: o.createdAt,
          status: 'ACTIVE',
          city: city,
          address: addr,
          createdAt: o.createdAt
        });
      } else {
        existing.totalOrders += 1;
        if (isPaid) existing.totalSpent += orderAmount;
        existing.activeCourses += activeCount;
        if (new Date(o.createdAt) > new Date(existing.lastOrderDate || '2000-01-01')) {
          existing.lastOrderDate = o.createdAt;
          if (o.studentMobile) existing.phone = o.studentMobile;
          if (city) existing.city = city;
          if (addr) existing.address = addr;
        }
      }
    });

    // Add demo accounts if not already present
    const demoEmails = [
      { id: 'std_demo_1', name: 'Aditya Agarwal', email: 'adityaagarwal113@gmail.com', phone: '+91 98765 43210', city: 'Mumbai', createdAt: '2026-06-01T00:00:00.000Z' },
      { id: 'std_demo_2', name: 'Pooja Agarwal', email: 'pooja.agarwal99@gmail.com', phone: '+91 98111 22334', city: 'Jaipur', createdAt: '2026-06-15T00:00:00.000Z' },
      { id: 'std_demo_3', name: 'Vikram Mehta', email: 'vikram.mehta.ca@gmail.com', phone: '+91 97234 56789', city: 'Ahmedabad', createdAt: '2026-07-01T00:00:00.000Z' }
    ];

    demoEmails.forEach(d => {
      if (!studentMap.has(d.email.toLowerCase())) {
        studentMap.set(d.email.toLowerCase(), {
          id: d.id,
          name: d.name,
          email: d.email,
          phone: d.phone,
          totalOrders: 0,
          totalSpent: 0,
          activeCourses: 0,
          status: 'ACTIVE',
          city: d.city,
          createdAt: d.createdAt
        });
      }
    });

    return Array.from(studentMap.values());
  },

  // ==========================================
  // PHASE 7: PAYMENT & UTR OPERATIONS
  // ==========================================
  getPendingPayments(): Order[] {
    return this.getOrders().filter(o => 
      o.status === 'PAYMENT_SUBMITTED' || 
      (o.utrNumber && (!o.paymentVerifiedAt && o.payment?.paymentStatus !== 'PAID'))
    );
  },

  verifyOrderPayment(orderId: string, verifiedBy?: string, notes?: string): Order | null {
    const orders = this.getOrders();
    const idx = orders.findIndex(o => o.orderId === orderId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const order = { ...orders[idx] };

    order.payment = {
      ...order.payment,
      paymentStatus: 'PAID',
      paidAt: now
    };
    order.paymentVerifiedAt = now;
    order.paymentVerifiedBy = verifiedBy || 'Aditya (Admin)';
    order.status = 'ORDER_CONFIRMED';
    order.orderStatus = 'ORDER_CONFIRMED';
    if (notes) order.notes = (order.notes ? order.notes + ' | ' : '') + notes;

    // Timeline entry
    const newTimelineEntry: OrderTimelineEntry = {
      timelineId: `tl_${order.orderId}_${Date.now()}`,
      orderId: order.orderId,
      status: 'ORDER_CONFIRMED',
      title: 'Payment Verified & Order Confirmed',
      message: `UTR ${order.utrNumber || 'N/A'} verified by accounts team. Transferred to academy fulfillment queue.`,
      changedBy: 'admin',
      actorName: verifiedBy || 'Admin Accounts',
      changedAt: now
    };
    order.timeline = [...(order.timeline || []), newTimelineEntry];
    order.updatedAt = now;

    orders[idx] = order;
    this.saveOrders(orders);

    AuditService.logAudit({
      actorId: verifiedBy || 'admin',
      actorRole: 'admin',
      action: 'payment_verified',
      resourceType: 'order',
      resourceId: order.orderId,
      details: { utrNumber: order.utrNumber, amount: order.finalPayableAmount || order.totalPartnerPrice }
    });

    NotificationService.sendNotification({
      userId: order.studentId || order.studentEmail,
      orderId: order.orderId,
      title: 'Payment Verified! Order Confirmed',
      message: `Your payment of ₹${(order.finalPayableAmount || order.totalPartnerPrice).toLocaleString('en-IN')} is verified. Course activation is underway.`,
      type: 'order_confirmed'
    });

    return order;
  },

  rejectOrderPayment(orderId: string, rejectedReason: string, rejectedBy?: string): Order | null {
    const orders = this.getOrders();
    const idx = orders.findIndex(o => o.orderId === orderId);
    if (idx === -1) return null;

    const now = new Date().toISOString();
    const order = { ...orders[idx] };

    order.payment = {
      ...order.payment,
      paymentStatus: 'FAILED'
    };
    order.status = 'PAYMENT_PENDING';
    order.orderStatus = 'PAYMENT_PENDING';
    order.notes = (order.notes ? order.notes + ' | ' : '') + `UTR Rejected: ${rejectedReason}`;

    const newTimelineEntry: OrderTimelineEntry = {
      timelineId: `tl_${order.orderId}_${Date.now()}`,
      orderId: order.orderId,
      status: 'PAYMENT_PENDING',
      title: 'Payment Verification Required',
      message: `Payment could not be verified: ${rejectedReason}. Please resubmit valid UTR or contact support.`,
      changedBy: 'admin',
      actorName: rejectedBy || 'Admin Accounts',
      changedAt: now
    };
    order.timeline = [...(order.timeline || []), newTimelineEntry];
    order.updatedAt = now;

    orders[idx] = order;
    this.saveOrders(orders);

    AuditService.logAudit({
      actorId: rejectedBy || 'admin',
      actorRole: 'admin',
      action: 'payment_rejected',
      resourceType: 'order',
      resourceId: order.orderId,
      details: { rejectedReason, utrNumber: order.utrNumber }
    });

    NotificationService.sendNotification({
      userId: order.studentId || order.studentEmail,
      orderId: order.orderId,
      title: 'Payment Action Required',
      message: `Your payment verification failed: ${rejectedReason}. Please update your UTR in your order tracking dashboard.`,
      type: 'payment_failed'
    });

    return order;
  },

  // ==========================================
  // PHASE 7: FINANCIAL ANALYTICS & METRICS
  // ==========================================
  getFinancialAnalytics(
    timeframe: 'today' | '7d' | '30d' | '90d' | 'year' | 'all' = '30d',
    customStart?: string,
    customEnd?: string
  ): {
    grossSales: number;
    netRevenue: number;
    totalOrders: number;
    averageOrderValue: number;
    totalMrp: number;
    totalDiscounts: number;
    totalCouponDiscounts: number;
    totalRefunded: number;
    providerCost: number;
    grossMargin: number;
    grossMarginPercent: number;
    ordersByStatus: Record<string, number>;
    revenueByDay: { date: string; revenue: number; orders: number; margin: number }[];
    topCourses: { courseId: string; title: string; revenue: number; unitsSold: number; facultyName: string }[];
    topCombos: { comboId: string; title: string; revenue: number; unitsSold: number }[];
    topFaculties: { facultyName: string; revenue: number; unitsSold: number }[];
    topProviders: { providerId: string; providerName: string; revenue: number; unitsSold: number; providerCost: number; margin: number }[];
    topSubjects: { subject: string; revenue: number; unitsSold: number }[];
  } {
    const orders = this.getOrders();
    const now = new Date();

    let startDate = new Date(0);
    let endDate = now;

    if (customStart && customEnd) {
      startDate = new Date(customStart);
      endDate = new Date(customEnd);
    } else {
      switch (timeframe) {
        case 'today':
          startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
          break;
        case '7d':
          startDate = new Date(now.getTime() - 7 * 86400000);
          break;
        case '30d':
          startDate = new Date(now.getTime() - 30 * 86400000);
          break;
        case '90d':
          startDate = new Date(now.getTime() - 90 * 86400000);
          break;
        case 'year':
          startDate = new Date(now.getFullYear(), 0, 1);
          break;
        case 'all':
        default:
          startDate = new Date(0);
          break;
      }
    }

    const filteredOrders = orders.filter(o => {
      const d = new Date(o.createdAt);
      return d >= startDate && d <= endDate;
    });

    let grossSales = 0;
    let totalMrp = 0;
    let totalDiscounts = 0;
    let totalCouponDiscounts = 0;
    let totalRefunded = 0;
    let providerCost = 0;
    const ordersByStatus: Record<string, number> = {};

    const dailyMap = new Map<string, { date: string; revenue: number; orders: number; margin: number }>();
    const courseMap = new Map<string, { courseId: string; title: string; revenue: number; unitsSold: number; facultyName: string }>();
    const comboMap = new Map<string, { comboId: string; title: string; revenue: number; unitsSold: number }>();
    const facultyMap = new Map<string, { facultyName: string; revenue: number; unitsSold: number }>();
    const providerMap = new Map<string, { providerId: string; providerName: string; revenue: number; unitsSold: number; providerCost: number; margin: number }>();
    const subjectMap = new Map<string, { subject: string; revenue: number; unitsSold: number }>();

    filteredOrders.forEach(o => {
      const status = o.status || 'ORDER_PLACED';
      ordersByStatus[status] = (ordersByStatus[status] || 0) + 1;

      const orderRevenue = o.finalPayableAmount || o.totalPartnerPrice || 0;
      const isPaid = o.payment?.paymentStatus === 'PAID' || o.status === 'PAID' || o.status === 'COMPLETED' || o.status === 'COURSE_ACTIVATED' || o.status === 'ORDER_CONFIRMED';
      
      if (isPaid) {
        grossSales += orderRevenue;
        totalMrp += (o.totalMrp || orderRevenue);
        totalDiscounts += (o.totalSavings || 0);
        totalCouponDiscounts += (o.couponDiscount || 0);

        if (o.refundStatus === 'COMPLETED' || o.status === 'REFUNDED') {
          totalRefunded += (o.refundAmount || orderRevenue);
        }

        // Daily aggregated map
        const dayKey = new Date(o.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
        const existingDay = dailyMap.get(dayKey) || { date: dayKey, revenue: 0, orders: 0, margin: 0 };
        existingDay.revenue += orderRevenue;
        existingDay.orders += 1;

        // Line items analysis
        o.items.forEach(item => {
          const itemRev = item.partnerPrice || 0;
          const itemCost = item.providerCost || Math.round(itemRev * 0.85); // 85% provider cost default if unset
          const itemMargin = itemRev - itemCost;
          providerCost += itemCost;
          existingDay.margin += itemMargin;

          // Course / Combo
          if (item.itemType === 'course' || item.productType === 'course') {
            const cur = courseMap.get(item.productId) || { courseId: item.productId, title: item.title || item.courseName || 'Course', revenue: 0, unitsSold: 0, facultyName: item.facultyName };
            cur.revenue += itemRev;
            cur.unitsSold += 1;
            courseMap.set(item.productId, cur);
          } else {
            const cur = comboMap.get(item.productId) || { comboId: item.productId, title: item.title || item.comboName || 'Combo Package', revenue: 0, unitsSold: 0 };
            cur.revenue += itemRev;
            cur.unitsSold += 1;
            comboMap.set(item.productId, cur);
          }

          // Faculty
          if (item.facultyName) {
            const cur = facultyMap.get(item.facultyName) || { facultyName: item.facultyName, revenue: 0, unitsSold: 0 };
            cur.revenue += itemRev;
            cur.unitsSold += 1;
            facultyMap.set(item.facultyName, cur);
          }

          // Provider
          const provId = item.providerId || 'prov_default';
          const provName = item.providerName || 'Authorized Academy';
          const curProv = providerMap.get(provId) || { providerId: provId, providerName: provName, revenue: 0, unitsSold: 0, providerCost: 0, margin: 0 };
          curProv.revenue += itemRev;
          curProv.unitsSold += 1;
          curProv.providerCost += itemCost;
          curProv.margin += itemMargin;
          providerMap.set(provId, curProv);

          // Subject
          const subj = item.subject || (item.subjects && item.subjects[0]) || 'General';
          const curSubj = subjectMap.get(subj) || { subject: subj, revenue: 0, unitsSold: 0 };
          curSubj.revenue += itemRev;
          curSubj.unitsSold += 1;
          subjectMap.set(subj, curSubj);
        });

        dailyMap.set(dayKey, existingDay);
      }
    });

    const netRevenue = grossSales - totalRefunded;
    const grossMargin = netRevenue - providerCost;
    const grossMarginPercent = netRevenue > 0 ? (grossMargin / netRevenue) * 100 : 0;
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? Math.round(grossSales / totalOrders) : 0;

    return {
      grossSales,
      netRevenue,
      totalOrders,
      averageOrderValue,
      totalMrp,
      totalDiscounts,
      totalCouponDiscounts,
      totalRefunded,
      providerCost,
      grossMargin,
      grossMarginPercent,
      ordersByStatus,
      revenueByDay: Array.from(dailyMap.values()),
      topCourses: Array.from(courseMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      topCombos: Array.from(comboMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      topFaculties: Array.from(facultyMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      topProviders: Array.from(providerMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
      topSubjects: Array.from(subjectMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5)
    };
  },

  // ==========================================
  // PHASE 7: GLOBAL ADMIN SEARCH
  // ==========================================
  globalAdminSearch(query: string): {
    orders: Order[];
    students: any[];
    courses: Course[];
    combos: Combo[];
    faculties: Faculty[];
    providers: Provider[];
    tickets: SupportTicket[];
    refunds: RefundRequest[];
  } {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { orders: [], students: [], courses: [], combos: [], faculties: [], providers: [], tickets: [], refunds: [] };
    }

    const orders = this.getOrders().filter(o => 
      o.orderId.toLowerCase().includes(q) ||
      o.studentName.toLowerCase().includes(q) ||
      o.studentEmail.toLowerCase().includes(q) ||
      (o.studentMobile && o.studentMobile.includes(q)) ||
      (o.utrNumber && o.utrNumber.toLowerCase().includes(q)) ||
      (o.trackingNumber && o.trackingNumber.toLowerCase().includes(q)) ||
      o.items.some(it => it.title.toLowerCase().includes(q) || it.facultyName.toLowerCase().includes(q))
    ).slice(0, 10);

    const students = this.getAllStudents().filter(s =>
      s.name.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q) ||
      (s.phone && s.phone.includes(q)) ||
      s.id.toLowerCase().includes(q)
    ).slice(0, 10);

    const courses = this.getCourses().filter(c =>
      c.courseName.toLowerCase().includes(q) ||
      c.subject.toLowerCase().includes(q) ||
      c.facultyName.toLowerCase().includes(q) ||
      c.level.toLowerCase().includes(q)
    ).slice(0, 10);

    const combos = this.getCombos().filter(c =>
      c.comboName.toLowerCase().includes(q) ||
      c.subjects.some(s => s.toLowerCase().includes(q)) ||
      c.facultyNames.some(f => f.toLowerCase().includes(q)) ||
      c.level.toLowerCase().includes(q)
    ).slice(0, 10);

    const faculties = this.getFaculties().filter(f =>
      f.name.toLowerCase().includes(q) ||
      f.subjects.some(s => s.toLowerCase().includes(q))
    ).slice(0, 10);

    const providers = this.getProviders().filter(p =>
      p.name.toLowerCase().includes(q) ||
      (p.code && p.code.toLowerCase().includes(q))
    ).slice(0, 10);

    const tickets = this.getSupportTickets().filter(t =>
      t.ticketNumber.toLowerCase().includes(q) ||
      t.subject.toLowerCase().includes(q) ||
      t.studentName.toLowerCase().includes(q) ||
      t.studentEmail.toLowerCase().includes(q) ||
      (t.orderId && t.orderId.toLowerCase().includes(q))
    ).slice(0, 10);

    const refunds = this.getRefundRequests().filter(r =>
      r.id.toLowerCase().includes(q) ||
      r.orderId.toLowerCase().includes(q) ||
      r.studentName.toLowerCase().includes(q) ||
      r.studentEmail.toLowerCase().includes(q)
    ).slice(0, 10);

    return { orders, students, courses, combos, faculties, providers, tickets, refunds };
  },

  // ==========================================
  // PHASE 7: SECURE CHECKOUT PRICE ENGINE
  // ==========================================
  calculateSecureCheckoutPricing(
    items: { productId: string; productType: 'course' | 'combo'; mode: string; validity?: string; views?: string }[],
    couponCode?: string,
    referralCode?: string
  ): {
    subtotalMrp: number;
    subtotalPartnerPrice: number;
    discount: number;
    couponDiscount: number;
    referralDiscount: number;
    finalPayableAmount: number;
    validatedItems: OrderItem[];
    appliedCoupon?: Coupon;
    isValid: boolean;
    error?: string;
  } {
    let subtotalMrp = 0;
    let subtotalPartnerPrice = 0;
    const validatedItems: OrderItem[] = [];

    const allCourses = this.getCourses();
    const allCombos = this.getCombos();

    for (const reqItem of items) {
      if (reqItem.productType === 'course') {
        const course = allCourses.find(c => c.courseId === reqItem.productId);
        if (!course) {
          return {
            subtotalMrp: 0,
            subtotalPartnerPrice: 0,
            discount: 0,
            couponDiscount: 0,
            referralDiscount: 0,
            finalPayableAmount: 0,
            validatedItems: [],
            isValid: false,
            error: `Course ID ${reqItem.productId} not found in official catalog.`
          };
        }
        subtotalMrp += course.mrp;
        subtotalPartnerPrice += course.partnerPrice;

        const providerCost = Math.round(course.partnerPrice * 0.85);
        validatedItems.push({
          itemId: `item_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          productId: course.courseId,
          itemType: 'course',
          productType: 'course',
          title: course.courseName,
          courseName: course.courseName,
          providerId: course.providerId,
          providerName: course.providerName,
          facultyId: course.facultyId,
          facultyName: course.facultyName,
          subject: course.subject,
          level: course.level,
          mode: (reqItem.mode as any) || course.modes[0] || 'Google Drive',
          attempt: course.attempt || 'Nov 2026',
          views: reqItem.views || course.views || '1.5x Views',
          validity: reqItem.validity || course.validity || 'Till Exam (9 Months)',
          mrp: course.mrp,
          partnerPrice: course.partnerPrice,
          providerCost,
          grossMargin: course.partnerPrice - providerCost,
          discountAmount: course.mrp - course.partnerPrice,
          discount: course.mrp - course.partnerPrice,
          fulfillmentStatus: 'PENDING_FORWARDING',
          activationStatus: 'PENDING'
        });
      } else {
        const combo = allCombos.find(c => c.comboId === reqItem.productId);
        if (!combo) {
          return {
            subtotalMrp: 0,
            subtotalPartnerPrice: 0,
            discount: 0,
            couponDiscount: 0,
            referralDiscount: 0,
            finalPayableAmount: 0,
            validatedItems: [],
            isValid: false,
            error: `Combo ID ${reqItem.productId} not found in official catalog.`
          };
        }
        subtotalMrp += combo.mrp;
        subtotalPartnerPrice += combo.partnerPrice;

        const providerCost = Math.round(combo.partnerPrice * 0.85);
        validatedItems.push({
          itemId: `item_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          productId: combo.comboId,
          itemType: 'combo',
          productType: 'combo',
          title: combo.comboName,
          comboName: combo.comboName,
          providerId: combo.providerIds?.[0] || 'prov_multi',
          providerName: combo.providerNames?.[0] || 'Authorized Academy Partners',
          facultyName: combo.facultyNames.join(', '),
          subject: combo.subjects.join(', '),
          subjects: combo.subjects,
          level: combo.level,
          mode: (reqItem.mode as any) || combo.modes[0] || 'Google Drive',
          attempt: combo.attempt || 'Nov 2026',
          views: reqItem.views || combo.views || '1.5x Views',
          validity: reqItem.validity || combo.validity || 'Till Exam (9 Months)',
          mrp: combo.mrp,
          partnerPrice: combo.partnerPrice,
          providerCost,
          grossMargin: combo.partnerPrice - providerCost,
          discountAmount: combo.mrp - combo.partnerPrice,
          discount: combo.mrp - combo.partnerPrice,
          fulfillmentStatus: 'PENDING_FORWARDING',
          activationStatus: 'PENDING'
        });
      }
    }

    let couponDiscount = 0;
    let appliedCoupon: Coupon | undefined;

    if (couponCode && couponCode.trim()) {
      const couponRes = this.validateCoupon(couponCode.trim(), subtotalPartnerPrice);
      if (couponRes.valid && couponRes.coupon) {
        couponDiscount = couponRes.discount;
        appliedCoupon = couponRes.coupon;
      }
    }

    let referralDiscount = 0;
    if (referralCode && referralCode.trim()) {
      // 5% standard referral discount capped at ₹500
      referralDiscount = Math.min(500, Math.round(subtotalPartnerPrice * 0.05));
    }

    const discount = subtotalMrp - subtotalPartnerPrice;
    const finalPayableAmount = Math.max(0, subtotalPartnerPrice - couponDiscount - referralDiscount);

    return {
      subtotalMrp,
      subtotalPartnerPrice,
      discount,
      couponDiscount,
      referralDiscount,
      finalPayableAmount,
      validatedItems,
      appliedCoupon,
      isValid: true
    };
  },

  // ==========================================
  // PHASE 7: EXTENDED CSV EXPORTERS
  // ==========================================
  exportStudentsToCSV(): string {
    const students = this.getAllStudents();
    const headers = ['Student ID', 'Full Name', 'Email', 'Mobile', 'City', 'Total Orders', 'Total Spent (INR)', 'Active Courses', 'Status', 'Registered Date', 'Last Order Date'];
    const rows = students.map(s => [
      `"${s.id}"`,
      `"${s.name.replace(/"/g, '""')}"`,
      `"${s.email}"`,
      `"${s.phone || ''}"`,
      `"${s.city || ''}"`,
      s.totalOrders,
      s.totalSpent,
      s.activeCourses,
      `"${s.status}"`,
      `"${new Date(s.createdAt).toLocaleDateString('en-IN')}"`,
      `"${s.lastOrderDate ? new Date(s.lastOrderDate).toLocaleDateString('en-IN') : 'N/A'}"`
    ].join(','));
    return [headers.join(','), ...rows].join('\n');
  },

  exportPaymentsToCSV(): string {
    const orders = this.getOrders();
    const headers = ['Order ID', 'Date', 'Student Name', 'Email', 'Mobile', 'Amount (INR)', 'Payment Gateway', 'UTR / Transaction ID', 'Payment Status', 'Verification Date', 'Verified By'];
    const rows = orders.map(o => [
      `"${o.orderId}"`,
      `"${new Date(o.createdAt).toLocaleDateString('en-IN')}"`,
      `"${o.studentName.replace(/"/g, '""')}"`,
      `"${o.studentEmail}"`,
      `"${o.studentMobile}"`,
      o.finalPayableAmount || o.totalPartnerPrice,
      `"${o.payment?.paymentGateway || 'UPI QR'}"`,
      `"${o.utrNumber || o.payment?.transactionId || 'N/A'}"`,
      `"${o.payment?.paymentStatus || 'PENDING'}"`,
      `"${o.paymentVerifiedAt ? new Date(o.paymentVerifiedAt).toLocaleDateString('en-IN') : 'Unverified'}"`,
      `"${o.paymentVerifiedBy || 'Pending'}"`
    ].join(','));
    return [headers.join(','), ...rows].join('\n');
  },

  exportRefundsToCSV(): string {
    const refunds = this.getRefundRequests();
    const headers = ['Refund ID', 'Order ID', 'Student Name', 'Email', 'Amount (INR)', 'Reason', 'Status', 'UPI / Bank Info', 'Refund Reference', 'Requested Date', 'Processed Date'];
    const rows = refunds.map(r => [
      `"${r.id}"`,
      `"${r.orderId}"`,
      `"${r.studentName.replace(/"/g, '""')}"`,
      `"${r.studentEmail}"`,
      r.amount,
      `"${r.reason.replace(/"/g, '""')}"`,
      `"${r.status}"`,
      `"${r.bankDetailsOrUpi || 'N/A'}"`,
      `"${r.refundReference || 'N/A'}"`,
      `"${new Date(r.requestedAt).toLocaleDateString('en-IN')}"`,
      `"${r.processedAt ? new Date(r.processedAt).toLocaleDateString('en-IN') : 'Pending'}"`
    ].join(','));
    return [headers.join(','), ...rows].join('\n');
  },

  exportSettlementsToCSV(): string {
    const settlements = this.getProviderSettlements();
    const headers = ['Settlement ID', 'Provider Name', 'Period', 'Order Count', 'Gross Sales (INR)', 'Provider Cost (INR)', 'Marketplace Commission (INR)', 'Amount Due (INR)', 'Amount Paid (INR)', 'Pending Balance (INR)', 'Status', 'Payment Reference', 'Settled Date'];
    const rows = settlements.map(s => [
      `"${s.id}"`,
      `"${s.providerName.replace(/"/g, '""')}"`,
      `"${s.period}"`,
      s.orderCount,
      s.grossSales,
      s.providerCost,
      s.marketplaceCommission,
      s.amountDue,
      s.amountPaid,
      s.pendingAmount,
      `"${s.status}"`,
      `"${s.paymentReference || 'N/A'}"`,
      `"${s.settledAt ? new Date(s.settledAt).toLocaleDateString('en-IN') : 'Pending'}"`
    ].join(','));
    return [headers.join(','), ...rows].join('\n');
  },

  exportFinancialSummaryToCSV(timeframe: 'today' | '7d' | '30d' | '90d' | 'year' | 'all' = '30d'): string {
    const data = this.getFinancialAnalytics(timeframe);
    const summaryLines = [
      `Financial Performance Summary (${timeframe.toUpperCase()})`,
      `Generated At,${new Date().toISOString()}`,
      `Gross Sales (INR),${data.grossSales}`,
      `Total Student MRP (INR),${data.totalMrp}`,
      `Student Discounts Delivered (INR),${data.totalDiscounts}`,
      `Coupon Discounts (INR),${data.totalCouponDiscounts}`,
      `Refunds Processed (INR),${data.totalRefunded}`,
      `Net Revenue (INR),${data.netRevenue}`,
      `Provider Fulfillment Cost (INR),${data.providerCost}`,
      `Gross Margin (INR),${data.grossMargin}`,
      `Gross Margin Percentage,${data.grossMarginPercent.toFixed(2)}%`,
      `Total Orders,${data.totalOrders}`,
      `Average Order Value (INR),${data.averageOrderValue}`,
      '',
      'Top Performing Courses',
      'Course ID,Course Name,Units Sold,Revenue (INR)'
    ];

    data.topCourses.forEach(c => {
      summaryLines.push(`"${c.courseId}","${c.title.replace(/"/g, '""')}",${c.unitsSold},${c.revenue}`);
    });

    summaryLines.push('', 'Top Performing Faculty Mentors', 'Faculty Name,Units Sold,Revenue (INR)');
    data.topFaculties.forEach(f => {
      summaryLines.push(`"${f.facultyName.replace(/"/g, '""')}",${f.unitsSold},${f.revenue}`);
    });

    return summaryLines.join('\n');
  },

  // Reset to original demo seed
  resetToDemoSeed(): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEYS.COURSES, JSON.stringify(SEED_COURSES));
    localStorage.setItem(STORAGE_KEYS.COMBOS, JSON.stringify(SEED_COMBOS));
    localStorage.setItem(STORAGE_KEYS.FACULTIES, JSON.stringify(SEED_FACULTIES));
    localStorage.setItem(STORAGE_KEYS.PROVIDERS, JSON.stringify(SEED_PROVIDERS));
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(SEED_ORDERS));
    localStorage.setItem(STORAGE_KEYS.COUPONS, JSON.stringify(SEED_COUPONS));
    localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(SEED_REVIEWS));
    localStorage.setItem(STORAGE_KEYS.REFERRALS, JSON.stringify(SEED_REFERRALS));
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_MARKETPLACE_SETTINGS));
    localStorage.setItem(STORAGE_KEYS.COMPARE, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.PROVIDER_CONFIGS, JSON.stringify(DEFAULT_PROVIDER_CONFIGS));
    localStorage.setItem(STORAGE_KEYS.RAW_RECORDS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.SYNC_JOBS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.PRICE_HISTORY, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.AVAILABILITY_HISTORY, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.ANOMALY_ALERTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.STAGING_PRODUCTS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.FORWARDING_RECORDS, JSON.stringify([]));
    localStorage.setItem(STORAGE_KEYS.ANNOUNCEMENTS, JSON.stringify(SEED_ANNOUNCEMENTS));
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(SEED_SUBJECTS));
    localStorage.setItem(STORAGE_KEYS.HERO_BANNER, JSON.stringify(SEED_HERO_BANNER));
    localStorage.setItem(STORAGE_KEYS.UPDATES, JSON.stringify(SEED_UPDATES));
    localStorage.setItem(STORAGE_KEYS.RESOURCES, JSON.stringify(SEED_RESOURCES));
    localStorage.setItem(STORAGE_KEYS.TRUST_POINTS, JSON.stringify(SEED_TRUST_POINTS));
    localStorage.setItem(STORAGE_KEYS.HOW_IT_WORKS, JSON.stringify(SEED_HOW_IT_WORKS));
    localStorage.setItem(STORAGE_KEYS.TESTIMONIALS, JSON.stringify(SEED_TESTIMONIALS));
    localStorage.setItem(STORAGE_KEYS.FAQS, JSON.stringify(SEED_FAQS));
    localStorage.setItem(STORAGE_KEYS.PROMO_OFFERS, JSON.stringify(SEED_PROMO_OFFERS));
    localStorage.setItem(STORAGE_KEYS.LEGAL_PAGES, JSON.stringify(SEED_LEGAL_PAGES));
    localStorage.setItem(STORAGE_KEYS.HOMEPAGE_SECTIONS, JSON.stringify(SEED_HOMEPAGE_SECTIONS));
    localStorage.setItem(STORAGE_KEYS.SEO_CONFIGS, JSON.stringify(SEED_SEO_CONFIGS));
    localStorage.setItem(STORAGE_KEYS.TICKETS, JSON.stringify(SEED_SUPPORT_TICKETS));
    localStorage.setItem(STORAGE_KEYS.REFUNDS, JSON.stringify(SEED_REFUND_REQUESTS));
    localStorage.setItem(STORAGE_KEYS.ADMIN_USERS, JSON.stringify(SEED_ADMIN_USERS));
    localStorage.setItem(STORAGE_KEYS.PROVIDER_SETTLEMENTS, JSON.stringify(SEED_PROVIDER_SETTLEMENTS));
    localStorage.setItem(STORAGE_KEYS.BANNERS, JSON.stringify(SEED_BANNERS));
    localStorage.setItem(STORAGE_KEYS.NAVIGATION_CONFIG, JSON.stringify(SEED_NAVIGATION_CONFIG));
    notifyListeners();
  }
};

