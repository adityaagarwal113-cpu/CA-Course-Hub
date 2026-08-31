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
  ProviderOrderForwardingRecord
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
  DEFAULT_MARKETPLACE_SETTINGS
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
  FORWARDING_RECORDS: 'ca_hub_forwarding_records_v1'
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

  getFeaturedCourses(): Course[] {
    return this.getCourses().filter(c => c.featured && c.active);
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
    notifyListeners();
  }
};
