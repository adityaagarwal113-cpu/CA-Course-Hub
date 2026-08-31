export type CALevel = 'CA Foundation' | 'CA Intermediate' | 'CA Final';

export type CourseMode = 'Google Drive' | 'Pen Drive' | 'Mobile App' | 'Live Stream' | 'Face to Face';

export type CourseType = 'Regular' | 'Fastrack' | 'Exam Booster' | 'Revision' | 'Question Bank';

export type IntegrationType = 'Manual' | 'API' | 'Coupon' | 'Direct Affiliate' | 'JSON' | 'CSV' | 'XML' | 'AUTHORIZED_SCRAPER' | 'CUSTOM';

export type ProviderEngineType = 'API' | 'JSON' | 'CSV' | 'XML' | 'AUTHORIZED_SCRAPER' | 'MANUAL' | 'CUSTOM';

export type ProviderEngineStatus = 'HEALTHY' | 'WARNING' | 'CRITICAL' | 'PAUSED' | 'SYNCING' | 'CONFIG_ERROR';

export type SyncFrequency = 'EVERY_15_MIN' | 'EVERY_30_MIN' | 'HOURLY' | 'EVERY_6_HOURS' | 'DAILY' | 'MANUAL';

export type PricingRuleType = 
  | 'FIXED_PARTNER_PRICE' 
  | 'PROVIDER_PRICE_MINUS_FIXED' 
  | 'PROVIDER_PRICE_MINUS_PERCENTAGE' 
  | 'PROVIDER_PROVIDED_PARTNER_PRICE' 
  | 'MANUAL';

export type PriceChangePolicy = 'AUTO_UPDATE' | 'REQUIRE_APPROVAL';

export type ProviderFulfillmentMethod = 
  | 'MANUAL' 
  | 'EMAIL' 
  | 'PROVIDER_DASHBOARD' 
  | 'API' 
  | 'WEBHOOK' 
  | 'PARTNER_LINK' 
  | 'CUSTOM';

export type SyncJobStatus = 'QUEUED' | 'RUNNING' | 'SUCCESS' | 'PARTIAL_SUCCESS' | 'FAILED';

export type ChangeType = 
  | 'NEW' 
  | 'UPDATED' 
  | 'UNCHANGED' 
  | 'REMOVED' 
  | 'PRICE_CHANGED' 
  | 'AVAILABILITY_CHANGED' 
  | 'CONTENT_CHANGED' 
  | 'ATTEMPT_CHANGED' 
  | 'VALIDITY_CHANGED';

export type OrderStatus =
  | 'PAYMENT_PENDING'
  | 'PAYMENT_SUCCESSFUL'
  | 'ORDER_CONFIRMED'
  | 'PROCESSING'
  | 'SENT_TO_PROVIDER'
  | 'COURSE_ACTIVATION_PENDING'
  | 'COURSE_ACTIVATED'
  | 'COMPLETED'
  | 'PAYMENT_FAILED'
  | 'CANCELLED'
  | 'REFUND_INITIATED'
  | 'REFUNDED'
  | 'PARTIALLY_FULFILLED'
  | 'FULFILMENT_ISSUE'
  // Legacy / case tolerance
  | 'Pending'
  | 'Verified'
  | 'Processing'
  | 'Confirmed'
  | 'Key Sent'
  | 'Dispatched'
  | 'Delivered'
  | 'Completed'
  | 'Cancelled'
  | 'pending'
  | 'verified'
  | 'processing'
  | 'dispatched'
  | 'delivered'
  | 'cancelled';

export type ItemFulfillmentStatus =
  | 'PENDING'
  | 'PENDING_DISPATCH'
  | 'PENDING_FORWARDING'
  | 'NOT_SENT'
  | 'SENT'
  | 'FORWARDED_TO_PROVIDER'
  | 'ACKNOWLEDGED'
  | 'PROCESSING'
  | 'SENT_TO_PROVIDER'
  | 'ACTIVATION_PENDING'
  | 'KEY_GENERATED'
  | 'ACTIVATED'
  | 'FULFILLED'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED';

export type ActivationStatus =
  | 'INACTIVE'
  | 'PENDING'
  | 'ACTIVE'
  | 'EXPIRED'
  | 'REVOKED';

export type RefundStatus =
  | 'NOT_REQUESTED'
  | 'REQUESTED'
  | 'PROCESSING'
  | 'REFUNDED'
  | 'REJECTED';

export type UserRole = 'student' | 'admin' | 'provider';

export interface Course {
  courseId: string;
  providerId: string;
  providerName?: string;
  externalProductId?: string;
  sourceType?: string;
  lastSyncedAt?: string;
  subject: string;
  facultyId: string;
  facultyName: string;
  courseName: string;
  level: CALevel;
  mode: CourseMode;
  attempt: string; // e.g. "May 2026 / Nov 2026", "May 2027"
  views: string; // e.g. "1.5 Views", "1.8 Views", "2.0 Views", "Unlimited"
  validity: string; // e.g. "6 Months", "9 Months", "12 Months", "Till Exam"
  mrp: number;
  partnerPrice: number;
  discountAmount: number;
  discountPercentage: number;
  courseType: CourseType;
  description: string;
  imageUrl: string;
  providerCourseUrl?: string;
  active: boolean;
  featured: boolean;
  booksIncluded?: string; // e.g. "Hardcopy Books (Set of 4)", "PDF Notes + MCQ Booklet"
  language?: string; // e.g. "Hindi + English (Hinglish)", "English"
  totalHours?: number;
  badges?: string[];
  badgeOrder?: number;
  tags?: string[];
  bestFor?: string[];
  availability?: ProductAvailability;
  relatedProductIds?: string[];
  offerPrice?: number;
  offerStart?: string;
  offerEnd?: string;
  offerActive?: boolean;
  averageRating?: number;
  reviewsCount?: number;
  seoTitle?: string;
  seoDescription?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Combo {
  comboId: string;
  providerId: string;
  providerName?: string;
  externalProductId?: string;
  sourceType?: string;
  lastSyncedAt?: string;
  facultyId: string;
  facultyName: string;
  comboName: string;
  level: CALevel;
  includedCourses: string[];
  subjects: string[];
  mode: CourseMode;
  attempt: string;
  views: string;
  validity: string;
  mrp: number;
  partnerPrice: number;
  discountAmount: number;
  discountPercentage: number;
  description: string;
  imageUrl: string;
  providerComboUrl?: string;
  active: boolean;
  featured: boolean;
  booksIncluded?: string;
  language?: string;
  badges?: string[];
  badgeOrder?: number;
  tags?: string[];
  bestFor?: string[];
  availability?: ProductAvailability;
  relatedProductIds?: string[];
  offerPrice?: number;
  offerStart?: string;
  offerEnd?: string;
  offerActive?: boolean;
  averageRating?: number;
  reviewsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Provider {
  providerId: string;
  providerName: string;
  websiteUrl: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  integrationType: IntegrationType;
  orderProcess: string;
  activationProcess: string;
  active: boolean;
  partnerDiscountMargin?: number;
  fulfillmentTerms?: string;
  agreementStatus?: 'active' | 'pending' | 'expired';
  logoUrl?: string;
  description?: string;
  rating?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Faculty {
  facultyId: string;
  facultyName: string;
  providerId: string;
  providerName?: string;
  subjects: string[];
  levels: CALevel[];
  imageUrl: string;
  description: string;
  active: boolean;
  experience?: string;
  designation?: string;
  popularCoursesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  cartItemId: string;
  itemType: 'course' | 'combo';
  item: Course | Combo;
  selectedMode: CourseMode;
  selectedAttempt: string;
  selectedValidity: string;
  selectedViews: string;
  partnerPrice: number;
  mrp: number;
  discountAmount: number;
}

export interface StudentInfo {
  fullName: string;
  email: string;
  mobile: string;
  attempt: string;
}

export interface ShippingAddress {
  address: string;
  landmark?: string;
  city: string;
  state: string;
  country: string;
  pinCode: string;
}

export interface StudentCheckoutInfo extends StudentInfo {
  address?: string;
  shippingAddress?: string;
  landmark?: string;
  city?: string;
  state?: string;
  country?: string;
  pinCode?: string;
  subject?: string;
  faculty?: string;
  course?: string;
  level?: CALevel;
  mode?: CourseMode;
  viewsAndValidity?: string;
  mrp?: number;
  partnerPrice?: number;
  orderNotes?: string;
}

export interface OrderItem {
  itemId: string;
  productId: string;
  itemType: 'course' | 'combo';
  productType?: 'course' | 'combo';
  title: string;
  courseName?: string;
  comboName?: string;
  providerId: string;
  providerName?: string;
  facultyId?: string;
  facultyName: string;
  subject: string;
  subjects?: string[];
  level: CALevel;
  mode: CourseMode;
  attempt: string;
  views: string;
  validity: string;
  mrp: number;
  partnerPrice: number;
  providerCost?: number;
  customerPrice?: number;
  grossMargin?: number;
  discountAmount?: number;
  discount?: number;
  fulfillmentStatus?: ItemFulfillmentStatus;
  activationStatus?: ActivationStatus;
  accessUrl?: string;
  activationReference?: string;
  activationDate?: string;
  expiryDate?: string;
  sentToProviderAt?: string;
  sentBy?: string;
}

export interface OrderPricing {
  subtotalMRP: number;
  totalDiscount: number;
  payableAmount: number;
  currency: string;
}

export interface OrderPayment {
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentGateway?: string;
  paymentId?: string | null;
  transactionId?: string | null;
  orderReference?: string;
  paidAt?: string;
}

export interface OrderTimelineEntry {
  timelineId: string;
  orderId: string;
  status: OrderStatus;
  title: string;
  message: string;
  changedBy: 'student' | 'admin' | 'provider' | 'system';
  actorName?: string;
  changedAt: string;
}

export interface Order {
  orderId: string;
  userId?: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  email?: string;
  studentMobile: string;
  mobile?: string;
  studentInfo?: StudentInfo;
  shippingAddress?: ShippingAddress | string;
  landmark?: string;
  city?: string;
  state?: string;
  country?: string;
  pinCode?: string;
  items: OrderItem[];
  pricing?: OrderPricing;
  payment?: OrderPayment;
  checkoutInfo?: StudentCheckoutInfo;
  totalMrp: number;
  totalPartnerPrice: number;
  totalSavings: number;
  couponCode?: string;
  couponDiscount?: number;
  referralCode?: string;
  referralDiscount?: number;
  finalPayableAmount?: number;
  appliedOfferDiscount?: number;
  utrNumber?: string;
  paymentScreenshotUrl?: string;
  paymentVerifiedAt?: string;
  paymentVerifiedBy?: string;
  status: OrderStatus;
  orderStatus?: OrderStatus;
  refundStatus?: RefundStatus;
  refundAmount?: number;
  refundReason?: string;
  refundInitiatedAt?: string;
  refundCompletedAt?: string;
  timeline?: OrderTimelineEntry[];
  licenseKey?: string;
  trackingNumber?: string;
  courierPartner?: string;
  dispatchDate?: string;
  sentToProviderAt?: string;
  sentBy?: string;
  providerNotes?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  notificationId: string;
  userId: string;
  orderId?: string;
  title: string;
  message: string;
  type:
    | 'payment_success'
    | 'order_confirmed'
    | 'order_processing'
    | 'sent_to_provider'
    | 'course_activated'
    | 'order_completed'
    | 'payment_failed'
    | 'refund_initiated'
    | 'refund_completed'
    | 'system';
  read: boolean;
  createdAt: string;
}

export interface AuditLog {
  logId: string;
  actorId: string;
  actorRole: string;
  actorName?: string;
  action: string;
  resourceType?: 'order' | 'course' | 'combo' | 'faculty' | 'provider' | 'user' | 'refund' | 'auth' | string;
  resourceId?: string;
  entityType?: string;
  entityId?: string;
  details: string | Record<string, any>;
  timestamp: string;
}

export interface ActivatedCourse {
  enrollmentId: string;
  orderId: string;
  itemId: string;
  courseId?: string;
  comboId?: string;
  courseName: string;
  facultyName: string;
  subject: string;
  level: CALevel;
  attempt: string;
  mode: CourseMode;
  views: string;
  validity: string;
  activationDate: string;
  expiryDate?: string;
  accessUrl?: string;
  activationReference?: string;
  providerId?: string;
  providerName?: string;
  status: 'ACTIVE' | 'EXPIRED' | 'PENDING';
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  providerId?: string; // If role === 'provider'
  phone?: string;
  targetLevel?: CALevel;
  targetAttempt?: string;
  savedShippingAddress?: ShippingAddress;
  city?: string;
  createdAt: string;
}

export enum PageView {
  HOME = 'home',
  ALL_COURSES = 'all-courses',
  COURSE_DETAILS = 'course-details',
  COMBOS = 'combos',
  COMBO_DETAILS = 'combo-details',
  FACULTY = 'faculty',
  FACULTY_DETAILS = 'faculty-details',
  FACULTY_PROFILE = 'faculty-profile',
  PROVIDER_PROFILE = 'provider-profile',
  EXAM_HUB = 'exam-hub',
  COMPARE = 'compare',
  WISHLIST = 'wishlist',
  LOGIN = 'login',
  REGISTER = 'register',
  CART = 'cart',
  CHECKOUT = 'checkout',
  STUDENT_DASHBOARD = 'student-dashboard',
  MY_ORDERS = 'my-orders',
  ORDER_TRACKING = 'order-tracking',
  PROVIDER_DASHBOARD = 'provider-dashboard',
  SUPPORT = 'support',
  NOTIFICATIONS = 'notifications',
  UPDATES = 'updates',
  UPDATE_DETAILS = 'update-details',
  RESOURCES = 'resources',
  RESOURCE_DETAILS = 'resource-details',
  TERMS = 'terms',
  PRIVACY = 'privacy',
  REFUND_POLICY = 'refund-policy',
  CANCELLATION_POLICY = 'cancellation-policy',
  DISPATCH_POLICY = 'dispatch-policy',
  LEGAL = 'legal',
  OFFERS = 'offers',
  NEED_HELP = 'need-help',
  CONTACT = 'contact',
  ABOUT = 'about',

  // Admin pages
  ADMIN_DASHBOARD = 'admin-dashboard',
  ADMIN_COURSES = 'admin-courses',
  ADMIN_COMBOS = 'admin-combos',
  ADMIN_FACULTIES = 'admin-faculties',
  ADMIN_PROVIDERS = 'admin-providers',
  ADMIN_ORDERS = 'admin-orders',
  ADMIN_PAYMENTS = 'admin-payments',
  ADMIN_REFUNDS = 'admin-refunds',
  ADMIN_STUDENTS = 'admin-students',
  ADMIN_PROVIDER_ORDERS = 'admin-provider-orders',
  ADMIN_SUPPORT = 'admin-support',
  ADMIN_COUPONS = 'admin-coupons',
  MANAGE_COUPONS = 'manage-coupons',
  ADMIN_REVIEWS = 'admin-reviews',
  MANAGE_REVIEWS = 'manage-reviews',
  ADMIN_REVIEWS_MODERATION = 'admin-reviews-moderation',
  ADMIN_REFERRALS = 'admin-referrals',
  MANAGE_REFERRALS = 'manage-referrals',
  ADMIN_FINANCE = 'admin-finance',
  ADMIN_SETTLEMENTS = 'admin-settlements',
  ADMIN_PROVIDER_SETTLEMENTS = 'admin-provider-settlements',
  ADMIN_USERS = 'admin-users',
  ADMIN_ADMINS = 'admin-admins',
  ADMIN_BANNERS = 'admin-banners',
  ADMIN_NAVIGATION = 'admin-navigation',
  ADMIN_IMPORT = 'admin-import',
  BULK_IMPORT = 'bulk-import',
  ADMIN_BULK_PRICING = 'admin-bulk-pricing',
  BULK_PRICING = 'bulk-pricing',
  ADMIN_SETTINGS = 'admin-settings',
  ADMIN_AUDIT = 'admin-audit-logs',
  ADMIN_AUDIT_LOGS = 'admin-audit-logs',
  ADMIN_ANALYTICS = 'admin-analytics',
  ADMIN_ANALYTICS_DASHBOARD = 'admin-analytics-dashboard',
  ADMIN_INTEGRATIONS = 'admin-integrations',
  ADMIN_INTEGRATION_DETAIL = 'admin-integration-detail',
  ADMIN_CHANGE_REVIEW = 'admin-change-review',
  ADMIN_ALERTS = 'admin-safety-alerts',
  ADMIN_SAFETY_ALERTS = 'admin-safety-alerts',
  ADMIN_ANNOUNCEMENTS = 'admin-announcements',
  ADMIN_CATEGORIES = 'admin-categories',
  ADMIN_SEO = 'admin-seo',
  ADMIN_HOMEPAGE_BUILDER = 'admin-homepage-builder',
  ADMIN_HOMEPAGE = 'admin-homepage',
  ADMIN_CMS = 'admin-cms',
  ADMIN_FAQS = 'admin-faqs',
  ADMIN_OFFERS = 'admin-offers',
  ADMIN_MEDIA = 'admin-media'
}

export interface Announcement {
  id: string;
  text: string;
  link?: string;
  linkText?: string;
  active: boolean;
  startDate?: string;
  endDate?: string;
  priority?: number;
  badge?: string;
  targetPage?: PageView;
  targetParams?: any;
  createdAt?: string;
}

export interface MarketplaceCategory {
  id: string;
  name: string;
  title?: string;
  slug: string;
  icon?: string;
  level?: CALevel;
  itemType?: 'course' | 'combo' | 'books' | 'test-series' | 'offers' | 'all';
  description?: string;
  badge?: string;
  active?: boolean;
  order?: number;
  subcategories?: {
    id: string;
    title: string;
    slug: string;
    subjectCode?: string;
  }[];
}

export interface SubjectConfig {
  id: string;
  name: string;
  code?: string;
  level: CALevel;
  icon?: string;
  featured?: boolean;
  order?: number;
  description?: string;
  active?: boolean;
}

export interface HeroBannerConfig {
  id?: string;
  headline?: string;
  subheading?: string;
  title?: string;
  subtitle?: string;
  badgeText?: string;
  highlightText?: string;
  primaryCtaText?: string;
  primaryCtaPage?: PageView;
  primaryBtnText?: string;
  secondaryCtaText?: string;
  secondaryCtaPage?: PageView;
  secondaryBtnText?: string;
  bannerTag?: string;
  imageUrl?: string;
  active?: boolean;
}

export type ProductAvailability = 'Available' | 'Out of Stock' | 'Temporarily Unavailable' | 'Coming Soon';

export type CouponDiscountType = 'FIXED' | 'PERCENTAGE';

export interface Coupon {
  couponId: string;
  couponCode: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minimumOrderValue: number;
  maximumDiscount?: number;
  validFrom: string;
  validUntil: string;
  usageLimit?: number;
  usedCount: number;
  perUserLimit?: number;
  applicableProducts?: string[];
  applicableProviders?: string[];
  applicableFaculties?: string[];
  applicableLevels?: CALevel[];
  applicableSubjects?: string[];
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CourseReview {
  reviewId: string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  productId: string;
  productType?: 'course' | 'combo';
  productTitle: string;
  orderId: string;
  rating: number;
  title: string;
  comment: string;
  isVerifiedPurchase: boolean;
  status: ReviewStatus;
  createdAt: string;
  updatedAt?: string;
}

export type ReferralStatus = 'PENDING' | 'QUALIFIED' | 'REWARDED' | 'CANCELLED';

export interface ReferralRecord {
  referralId: string;
  referralCode: string;
  referrerStudentId: string;
  referrerName?: string;
  newStudentId: string;
  newStudentName?: string;
  orderId: string;
  orderAmount: number;
  rewardAmount: number;
  status: ReferralStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ReferralConfig {
  referrerReward: number;
  newStudentDiscount: number;
  minimumOrderValue: number;
  rewardEligibility: string;
  maxRewardsPerUser: number;
  expiryDays: number;
  enabled: boolean;
}

export type AlertType = 'PRICE_DROP' | 'NEW_BATCH' | 'NEW_ATTEMPT' | 'OFFER' | 'AVAILABILITY';

export interface ProductAlert {
  alertId: string;
  studentId: string;
  studentEmail: string;
  studentPhone?: string;
  productId: string;
  productType: 'course' | 'combo';
  productTitle: string;
  alertType: AlertType;
  targetPrice?: number;
  targetAttempt?: string;
  targetFaculty?: string;
  active: boolean;
  createdAt: string;
  notifiedAt?: string;
}

export interface WishlistItem {
  wishlistId: string;
  studentId: string;
  productId: string;
  productType: 'course' | 'combo';
  createdAt: string;
}

export interface RecentlyViewedItem {
  productId: string;
  productType: 'course' | 'combo';
  title: string;
  facultyName: string;
  providerName?: string;
  level: CALevel;
  subject: string;
  mrp: number;
  partnerPrice: number;
  discountPercentage: number;
  imageUrl?: string;
  mode: CourseMode;
  attempt: string;
  viewedAt: string;
}

export interface MarketplaceSettings {
  websiteName: string;
  marketplaceName?: string;
  logoText?: string;
  tagline?: string;
  contactEmail?: string;
  supportEmail?: string;
  supportPhone?: string;
  whatsappNumber?: string;
  upiId?: string;
  merchantName?: string;
  defaultCountry?: string;
  currency?: string;
  currencySymbol?: string;
  paymentExpiryMinutes?: number;
  upiSettings?: {
    upiId: string;
    merchantName: string;
    autoVerifyMockUPI?: boolean;
    qrCodeEnabled?: boolean;
  };
  notificationSettings?: {
    emailAlertsOnOrder?: boolean;
    smsAlertsOnKeyDispatch?: boolean;
    whatsappOrderUpdates?: boolean;
  };
  referralSettings: ReferralConfig;
  enableCouponEngine: boolean;
  autoApproveReviews: boolean;
  notifyAdminOnNewOrder: boolean;
  notifyProviderOnAssignment: boolean;
  floatingSupport?: {
    enabled: boolean;
    whatsappNumber: string;
    defaultMessage: string;
    position: 'bottom-right' | 'bottom-left';
    phoneSupportNumber?: string;
    supportHours?: string;
  };
}

// ==========================================
// PHASE 6C PART 2 CONTENT & MARKETING TYPES
// ==========================================

export type UpdateCategory = 
  | 'Exam Announcements' 
  | 'Attempt Updates' 
  | 'Course Launches' 
  | 'Batch Announcements' 
  | 'CA Education Updates' 
  | 'Platform Announcements';

export interface UpdateItem {
  id: string;
  title: string;
  slug: string;
  imageUrl?: string;
  shortDescription: string;
  content: string;
  category: UpdateCategory;
  publishedDate: string;
  author: string;
  seoTitle?: string;
  seoDescription?: string;
  status: 'DRAFT' | 'PUBLISHED';
  tags?: string[];
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type ResourceCategory = 
  | 'Study Guides' 
  | 'Course Comparison' 
  | 'Faculty Comparison' 
  | 'Attempt Preparation' 
  | 'CA Planning' 
  | 'Buying Guides' 
  | 'FAQs';

export interface ResourceArticle {
  id: string;
  title: string;
  slug: string;
  imageUrl?: string;
  summary: string;
  content: string;
  category: ResourceCategory;
  level?: CALevel | 'All';
  readTimeMinutes?: number;
  author: string;
  publishedDate: string;
  status: 'DRAFT' | 'PUBLISHED';
  seoTitle?: string;
  seoDescription?: string;
  tags?: string[];
  featured?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface TrustPoint {
  id: string;
  title: string;
  subtitle: string;
  icon?: string;
  order: number;
  active: boolean;
}

export interface HowItWorksStep {
  stepNumber: number;
  title: string;
  description: string;
  icon?: string;
  active: boolean;
}

export interface StudentTestimonial {
  id: string;
  studentName: string;
  role?: string;
  rank?: string;
  studentLevel?: CALevel;
  attemptCleared?: string;
  rankAchieved?: string;
  facultyName?: string;
  courseName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  featured: boolean;
  order: number;
  createdAt: string;
  avatarUrl?: string;
}

export type Testimonial = StudentTestimonial;

export type FaqCategory = 
  | 'Courses' 
  | 'Payment' 
  | 'UPI' 
  | 'Orders' 
  | 'Discounts' 
  | 'Validity' 
  | 'Views' 
  | 'Activation' 
  | 'Refunds' 
  | 'Provider' 
  | 'General';

export interface FaqItem {
  id: string;
  category: FaqCategory;
  question: string;
  answer: string;
  order: number;
  active: boolean;
}

export interface PromoOffer {
  id: string;
  title: string;
  subtitle: string;
  discountText?: string;
  badge?: string;
  offerPrice?: number;
  originalPrice?: number;
  targetLevel?: CALevel | 'All';
  targetType?: 'course' | 'combo' | 'all';
  targetId?: string;
  startDate: string;
  endDate: string;
  active: boolean;
  priority: number;
  bannerUrl?: string;
  ctaText?: string;
  ctaPage?: PageView;
  ctaParams?: any;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  categories: string[];
  subscribedAt: string;
  active: boolean;
}

export interface LegalPageContent {
  slug: 'terms' | 'privacy' | 'refund-policy' | 'cancellation-policy' | 'contact' | 'about';
  title: string;
  content: string;
  lastUpdated: string;
}

export type HomepageSectionType = 
  | 'announcements'
  | 'hero'
  | 'categories'
  | 'subjects'
  | 'featured_courses'
  | 'popular_courses'
  | 'best_value'
  | 'price_drops'
  | 'combos'
  | 'upcoming_batches'
  | 'new_courses'
  | 'faculties'
  | 'providers'
  | 'latest_updates'
  | 'resources'
  | 'trust'
  | 'how_it_works'
  | 'testimonials'
  | 'faq'
  | 'support_cta'
  | 'newsletter';

export interface HomepageSectionConfig {
  id: string;
  type: HomepageSectionType;
  enabled: boolean;
  order: number;
  heading?: string;
  subtitle?: string;
  badgeText?: string;
  ctaText?: string;
  ctaLink?: string;
  customData?: Record<string, any>;
}

export interface MediaItem {
  id: string;
  name: string;
  title?: string;
  url: string;
  sizeBytes: number;
  mimeType: string;
  folder?: string;
  uploadedAt: string;
  usedInCount?: number;
  usedIn?: string[];
}

export interface SeoConfig {
  id: string;
  pageKey: string; // e.g. 'home', 'all-courses', 'updates', 'resources'
  seoTitle: string;
  metaDescription: string;
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export interface AnalyticsEvent {
  id: string;
  eventName: string;
  studentId?: string;
  payload?: Record<string, any>;
  timestamp: string;
}

// ===================================================
// PROVIDER DATA ENGINE & INTEGRATION SYSTEM INTERFACES
// ===================================================

export interface FieldMappingRule {
  targetField: string; // e.g. "courseName", "partnerPrice", "mrp", "subject", "facultyName", "level", "mode", "attempt", "validity", "views", "imageUrl", "booksIncluded", "description"
  sourceField: string; // e.g. "product_title", "sale_price", "regular_price", "category", "instructor"
  required?: boolean;
  dataType?: 'string' | 'number' | 'boolean' | 'array';
  defaultValue?: any;
  transformFunction?: 'lowercase' | 'uppercase' | 'trim' | 'strip_html' | 'extract_number' | 'none';
}

export interface TermNormalizationRule {
  category: 'level' | 'subject' | 'mode' | 'attempt' | 'faculty';
  externalTerm: string; // e.g. "Final", "Inter", "DT", "FR", "BB Sir", "GD", "PD"
  normalizedTerm: string; // e.g. "CA Final", "CA Intermediate", "Direct Tax Laws & International Taxation (DT)"
}

export interface ApiConnectorConfig {
  apiUrl: string;
  httpMethod: 'GET' | 'POST';
  authType: 'BEARER_TOKEN' | 'API_KEY' | 'BASIC_AUTH' | 'CUSTOM_HEADER' | 'NONE';
  authSecretKeyName?: string; // Stored securely in backend secrets
  headerMask?: Record<string, string>;
  customHeaders?: Record<string, string>;
  queryParams?: Record<string, string>;
  paginationType?: 'page_number' | 'offset_limit' | 'cursor' | 'none';
  paginationParam?: string;
  pageSizeParam?: string;
  pageSize?: number;
  dataJsonPath?: string; // e.g. "data.courses" or "items"
  rateLimitPerMin?: number;
  timeoutMs?: number;
  maxRetries?: number;
  retryDelayMs?: number;
}

export interface JsonFeedConfig {
  feedUrl: string;
  authType: 'BEARER_TOKEN' | 'API_KEY' | 'NONE';
  authSecretKeyName?: string;
  dataJsonPath?: string; // e.g. "products" or "root"
  refreshIntervalMinutes?: number;
  headers?: Record<string, string>;
}

export interface CsvImportConfig {
  remoteCsvUrl?: string;
  hasHeaders: boolean;
  delimiter: ',' | ';' | '\t' | '|';
  quoteChar?: string;
  encoding?: string;
  autoSyncRemoteUrl?: boolean;
}

export interface XmlFeedConfig {
  feedUrl: string;
  itemElementTag: string; // e.g. "course" or "item" or "product"
  authType: 'BEARER_TOKEN' | 'API_KEY' | 'NONE';
  authSecretKeyName?: string;
}

export interface ScraperSelectorConfig {
  targetUrl: string;
  listContainerSelector?: string;
  itemWrapperSelector: string;
  courseNameSelector: string;
  facultySelector?: string;
  subjectSelector?: string;
  levelSelector?: string;
  modeSelector?: string;
  attemptSelector?: string;
  viewsSelector?: string;
  validitySelector?: string;
  mrpSelector?: string;
  priceSelector?: string;
  availabilitySelector?: string;
  courseUrlSelector?: string;
  imageSelector?: string;
  booksSelector?: string;
  descriptionSelector?: string;
  delayBetweenRequestsMs?: number;
  allowedDomains: string[];
  respectRobotsTxt: boolean;
}

export interface CustomConnectorConfig {
  connectorName: string;
  customEndpoint?: string;
  customAdapterId: string;
  options?: Record<string, any>;
}

export interface ProviderIntegrationConfig {
  providerId: string;
  providerName: string;
  integrationType: ProviderEngineType;
  integrationStatus: ProviderEngineStatus;
  dataSourceSummary: string; // e.g. "REST API v2", "Daily JSON Feed", "Authorized Scraper (Catalog Portal)"
  syncFrequency: SyncFrequency;
  lastSyncAt?: string;
  nextSyncAt?: string;
  lastSuccessfulSyncAt?: string;
  lastFailedSyncAt?: string;
  active: boolean;
  requiresApproval: boolean;
  autoPublish: boolean;
  pricingRule: PricingRuleType;
  pricingRuleValue: number; // percentage (e.g. 15 for 15% discount) or flat amount
  priceChangePolicy: PriceChangePolicy;
  maxPriceDropPercentAlert: number; // default 30%
  maxProductDisappearPercentAlert: number; // default 20%
  staleThresholdDays: number; // default 3 days
  fulfillmentMethod: ProviderFulfillmentMethod;
  notificationEmail?: string;
  webhookUrl?: string;
  healthScore: 'HEALTHY' | 'WARNING' | 'CRITICAL';
  lastErrorMessage?: string;
  fieldMappings: FieldMappingRule[];
  termMappings: TermNormalizationRule[];
  apiConfig?: ApiConnectorConfig;
  jsonConfig?: JsonFeedConfig;
  csvConfig?: CsvImportConfig;
  xmlConfig?: XmlFeedConfig;
  scraperConfig?: ScraperSelectorConfig;
  customConfig?: CustomConnectorConfig;
  createdAt: string;
  updatedAt: string;
}

export interface ProviderRawDataRecord {
  recordId: string;
  providerId: string;
  sourceType: ProviderEngineType;
  sourceUrl?: string;
  externalProductId?: string;
  rawData: any;
  retrievedAt: string;
  syncId: string;
}

export interface SyncJobRecord {
  syncJobId: string;
  providerId: string;
  providerName: string;
  startedAt: string;
  completedAt?: string;
  status: SyncJobStatus;
  recordsFetched: number;
  recordsCreated: number;
  recordsUpdated: number;
  recordsUnchanged: number;
  recordsRemoved: number;
  priceChangesCount: number;
  availabilityChangesCount: number;
  errors: string[];
  durationMs: number;
  triggeredBy: 'SCHEDULED' | 'MANUAL' | 'WEBHOOK' | 'SYSTEM';
}

export interface PriceHistoryRecord {
  priceChangeId: string;
  providerId: string;
  providerName: string;
  productId: string;
  productTitle: string;
  productType: 'course' | 'combo';
  oldMrp: number;
  newMrp: number;
  oldPartnerPrice: number;
  newPartnerPrice: number;
  status: 'APPLIED' | 'PENDING_APPROVAL' | 'REJECTED';
  source: string;
  changedAt: string;
  approvedBy?: string;
  rejectedReason?: string;
}

export interface AvailabilityHistoryRecord {
  historyId: string;
  providerId: string;
  providerName: string;
  productId: string;
  productTitle: string;
  productType: 'course' | 'combo';
  oldAvailability: ProductAvailability;
  newAvailability: ProductAvailability;
  changedAt: string;
  source: string;
}

export interface CatalogueAnomalyAlert {
  alertId: string;
  providerId: string;
  providerName: string;
  type: 
    | 'EXCESSIVE_PRICE_DROP' 
    | 'EXCESSIVE_DELETIONS' 
    | 'SYNC_FAILURE' 
    | 'AUTH_ERROR' 
    | 'STALE_DATA' 
    | 'ORDER_FORWARD_FAILED' 
    | 'INVALID_SCHEMA';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  message: string;
  details?: any;
  acknowledged: boolean;
  createdAt: string;
}

export interface StagingProduct {
  stagingId: string;
  providerId: string;
  providerName: string;
  externalProductId: string;
  productType: 'course' | 'combo';
  proposedData: Partial<Course> | Partial<Combo>;
  validationErrors: string[];
  status: 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'DUPLICATE_FLAGGED';
  confidenceScore: number; // 0 - 100
  matchReason?: string;
  matchedExistingProductId?: string;
  detectedChangeType: ChangeType;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface ProviderOrderForwardingRecord {
  forwardingId: string;
  orderId: string;
  itemId: string;
  providerId: string;
  providerName: string;
  method: ProviderFulfillmentMethod;
  status: ItemFulfillmentStatus;
  sentAt?: string;
  sentBy?: string;
  acknowledgedAt?: string;
  providerOrderId?: string;
  error?: string;
  activationData?: {
    serialKey?: string;
    accessUrl?: string;
    expiryDate?: string;
    instructions?: string;
  };
  notes?: string;
}

// ==========================================
// PHASE 7 ADMIN OPERATIONS & BUSINESS TYPES
// ==========================================

export type AdminRole = 
  | 'SUPER_ADMIN' 
  | 'ADMIN' 
  | 'ORDER_MANAGER' 
  | 'CONTENT_MANAGER' 
  | 'PROVIDER_MANAGER' 
  | 'SUPPORT_MANAGER' 
  | 'FINANCE_MANAGER';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  phone?: string;
  avatarUrl?: string;
  active: boolean;
  lastLoginAt?: string;
  createdAt: string;
  permissions?: string[];
}

export type TicketCategory = 
  | 'Payment' 
  | 'Order' 
  | 'Course Activation' 
  | 'Course Information' 
  | 'Refund' 
  | 'Technical' 
  | 'Other';

export type TicketStatus = 
  | 'OPEN' 
  | 'IN_PROGRESS' 
  | 'WAITING_FOR_STUDENT' 
  | 'RESOLVED' 
  | 'CLOSED';

export type TicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'student' | 'admin' | 'support';
  message: string;
  timestamp: string;
  isInternalNote?: boolean; // Admin only, never visible to student
  attachments?: string[];
}

export interface SupportTicket {
  id: string;
  ticketNumber: string; // e.g. "TKT-1042"
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  orderId?: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  subject: string;
  description: string;
  assignedAdminId?: string;
  assignedAdminName?: string;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export type DetailedRefundStatus = 
  | 'REQUESTED' 
  | 'UNDER_REVIEW' 
  | 'APPROVED' 
  | 'REJECTED' 
  | 'PROCESSING' 
  | 'COMPLETED';

export interface RefundRequest {
  id: string;
  orderId: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  amount: number;
  reason: string;
  status: DetailedRefundStatus;
  bankDetailsOrUpi?: string;
  adminNotes?: string;
  rejectedReason?: string;
  requestedAt: string;
  updatedAt: string;
  processedAt?: string;
  refundReference?: string;
}

export interface ProviderSettlementRecord {
  id: string;
  providerId: string;
  providerName: string;
  period: string; // e.g. "August 2026", "Week 35"
  orderCount: number;
  grossSales: number;
  providerCost: number;
  marketplaceCommission: number;
  amountDue: number;
  amountPaid: number;
  pendingAmount: number;
  status: 'PENDING' | 'PARTIALLY_PAID' | 'SETTLED';
  settledAt?: string;
  paymentReference?: string;
  notes?: string;
}

export interface BannerItem {
  id: string;
  title: string;
  subtitle?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  linkUrl?: string;
  ctaText?: string;
  targetPage?: PageView;
  targetParams?: any;
  badgeText?: string;
  targetLevel?: CALevel | 'All';
  startDate?: string;
  endDate?: string;
  priority: number;
  active: boolean;
  position?: 'hero' | 'promo_strip' | 'sidebar' | 'footer';
  createdAt: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  link: string;
  page?: PageView;
  params?: any;
  isExternal?: boolean;
  badge?: string;
  order: number;
  active: boolean;
  children?: NavigationItem[];
}

export interface NavigationConfig {
  headerLinks: NavigationItem[];
  footerLinks: {
    sectionTitle: string;
    items: NavigationItem[];
  }[];
}


