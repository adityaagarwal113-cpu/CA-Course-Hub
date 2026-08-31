import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { PageView, CALevel } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DemoBanner } from './components/DemoBanner';

// Pages (Student & Public Portal)
import { HomePage } from './pages/HomePage';
import { AllCoursesPage } from './pages/AllCoursesPage';
import { CourseDetailsPage } from './pages/CourseDetailsPage';
import { CombosPage } from './pages/CombosPage';
import { ComboDetailsPage } from './pages/ComboDetailsPage';
import { FacultyPage } from './pages/FacultyPage';
import { FacultyProfilePage } from './pages/FacultyProfilePage';
import { ProviderProfilePage } from './pages/ProviderProfilePage';
import { ComparePage } from './pages/ComparePage';
import { WishlistPage } from './pages/WishlistPage';
import { ExamHubPage } from './pages/ExamHubPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage';

// Content, Offers, Legal & Support Pages
import { UpdatesPage } from './pages/UpdatesPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { OffersPage } from './pages/OffersPage';
import { LegalPage } from './pages/LegalPage';
import { NeedHelpPage } from './pages/NeedHelpPage';
import { FloatingSupportButton } from './components/home/FloatingSupportButton';

// Admin Architecture Layout
import { AdminLayout } from './components/admin/AdminLayout';

// Admin CMS & Operations Suite
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { ManageCoursesPage } from './pages/admin/ManageCoursesPage';
import { ManageCombosPage } from './pages/admin/ManageCombosPage';
import { ManageFacultiesPage } from './pages/admin/ManageFacultiesPage';
import { ManageProvidersPage } from './pages/admin/ManageProvidersPage';
import { ManageOrdersPage } from './pages/admin/ManageOrdersPage';
import { ManageIntegrationsPage } from './pages/admin/ManageIntegrationsPage';
import { IntegrationDetailPage } from './pages/admin/IntegrationDetailPage';
import { ChangeReviewQueuePage } from './pages/admin/ChangeReviewQueuePage';
import { SafetyAlertsPage } from './pages/admin/SafetyAlertsPage';
import { ManageCouponsPage } from './pages/admin/ManageCouponsPage';
import { ManageReviewsPage } from './pages/admin/ManageReviewsPage';
import { ManageReferralsPage } from './pages/admin/ManageReferralsPage';
import { BulkImportPage } from './pages/admin/BulkImportPage';
import { BulkPricingPage } from './pages/admin/BulkPricingPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminAnnouncementsPage } from './pages/AdminAnnouncementsPage';
import { AdminCategoriesPage } from './pages/AdminCategoriesPage';
import { AdminHomepageBuilder } from './pages/admin/AdminHomepageBuilder';
import { AdminContentUpdates } from './pages/admin/AdminContentUpdates';
import { AdminContentResources } from './pages/admin/AdminContentResources';
import { AdminOffers } from './pages/admin/AdminOffers';
import { AdminFaqs } from './pages/admin/AdminFaqs';
import { AdminReviewsModeration } from './pages/admin/AdminReviewsModeration';
import { AdminMediaLibrary } from './pages/admin/AdminMediaLibrary';
import { AdminSeoSettings } from './pages/admin/AdminSeoSettings';
import { AdminAnalyticsDashboard } from './pages/admin/AdminAnalyticsDashboard';

// Phase 7 Dedicated Admin Pages
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminRefundsPage } from './pages/admin/AdminRefundsPage';
import { AdminSupportPage } from './pages/admin/AdminSupportPage';
import { AdminStudentsPage } from './pages/admin/AdminStudentsPage';
import { AdminSettlementsPage } from './pages/admin/AdminSettlementsPage';
import { AdminBannersPage } from './pages/admin/AdminBannersPage';
import { AdminNavigationPage } from './pages/admin/AdminNavigationPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';

export function AppContent() {
  const [currentPage, setCurrentPage] = useState<PageView>(PageView.HOME);
  const [navParams, setNavParams] = useState<any>({});
  const [selectedLevel, setSelectedLevel] = useState<CALevel | 'All'>('All');
  const { user, isAdmin, role, switchRole } = useAuth();

  const handleNavigate = (page: PageView, params: any = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLevel = (lvl: CALevel | 'All') => {
    setSelectedLevel(lvl);
  };

  const isAdminRoute = (
    currentPage.startsWith('admin-') || 
    currentPage.startsWith('manage-') || 
    currentPage.startsWith('bulk-')
  );

  // Render Admin Layout Pages
  if (isAdminRoute) {
    let adminContentNode: React.ReactNode = null;
    let pageTitle = 'Control Center';
    let pageSubtitle = 'Marketplace Operations Console';

    switch (currentPage) {
      case PageView.ADMIN_DASHBOARD:
        pageTitle = 'Operations Command Console';
        pageSubtitle = 'Real-time financial performance, pending action queues, and system status';
        adminContentNode = <AdminDashboardPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_PAYMENTS:
        pageTitle = 'Payments & UTR Verification Desk';
        pageSubtitle = 'Audit incoming bank transfers, manual UPI UTR codes, and unlock course fulfillment';
        adminContentNode = <AdminPaymentsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_REFUNDS:
        pageTitle = 'Refund & Cancellation Management';
        pageSubtitle = 'Review student refund claims, verify policy criteria, and log banking payout receipts';
        adminContentNode = (
          <AdminRefundsPage
            onNavigate={handleNavigate}
            selectedRefundId={navParams.selectedRefundId}
          />
        );
        break;

      case PageView.ADMIN_SUPPORT:
        pageTitle = 'Support & Inquiries Desk';
        pageSubtitle = 'Direct student correspondence for serial keys, course access, and resolution tracking';
        adminContentNode = (
          <AdminSupportPage
            onNavigate={handleNavigate}
            selectedTicketId={navParams.selectedTicketId}
          />
        );
        break;

      case PageView.ADMIN_STUDENTS:
        pageTitle = 'Student Directory & Accounts';
        pageSubtitle = 'Track student order histories, active batch enrollments, and lifetime spend';
        adminContentNode = (
          <AdminStudentsPage
            onNavigate={handleNavigate}
            searchEmail={navParams.searchEmail}
          />
        );
        break;

      case PageView.ADMIN_SETTLEMENTS:
        pageTitle = 'Provider Settlements & Financial Ledger';
        pageSubtitle = 'Partner revenue reconciliation, platform fee margins, and banking payout records';
        adminContentNode = <AdminSettlementsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_BANNERS:
        pageTitle = 'Hero Banners & Carousel Manager';
        pageSubtitle = 'Configure visual slider banners, promotional tags, flash sale announcements, and redirect links';
        adminContentNode = <AdminBannersPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_NAVIGATION:
        pageTitle = 'Header & Menu Navigation Builder';
        pageSubtitle = 'Customize the top navigation bar links, highlight pills, categories, and route destinations';
        adminContentNode = <AdminNavigationPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_USERS:
        pageTitle = 'Admin Users & RBAC Permissions';
        pageSubtitle = 'Manage internal operator accounts, assign granular role boundaries, and control workspace privileges';
        adminContentNode = <AdminUsersPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_COURSES:
        pageTitle = 'Course Catalog Management';
        pageSubtitle = 'Create, edit, and organize individual CA subject courses, validity packages, and pricing';
        adminContentNode = (
          <ManageCoursesPage
            onNavigate={handleNavigate}
            editCourseId={navParams.editCourseId}
            isCreating={navParams.isCreating}
          />
        );
        break;

      case PageView.ADMIN_COMBOS:
        pageTitle = 'Combo Package Master';
        pageSubtitle = 'Curate multi-subject and group bundles with tiered combo savings and faculty combinations';
        adminContentNode = <ManageCombosPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_FACULTIES:
        pageTitle = 'Faculty Educator Profiles';
        pageSubtitle = 'Manage renowned CA faculties, subject specializations, bios, and associated course links';
        adminContentNode = <ManageFacultiesPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_PROVIDERS:
        pageTitle = 'Academies & Publishing Partners';
        pageSubtitle = 'Authorized partner academies, dispatch SLAs, and commission agreements';
        adminContentNode = <ManageProvidersPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_ORDERS:
        pageTitle = 'Orders & Fulfillment Forwarding';
        pageSubtitle = 'Track student purchases, serial key generation, and partner dispatch confirmations';
        adminContentNode = (
          <ManageOrdersPage
            onNavigate={handleNavigate}
            highlightOrderId={navParams.selectedOrderId || navParams.highlightOrderId}
          />
        );
        break;

      case PageView.ADMIN_BULK_PRICING:
      case PageView.BULK_PRICING:
        pageTitle = 'Bulk Pricing & Margin Rules';
        pageSubtitle = 'Batch pricing updates, minimum margin guardrails, and category-wide price revisions';
        adminContentNode = <BulkPricingPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_COUPONS:
      case PageView.MANAGE_COUPONS:
        pageTitle = 'Coupons & Discount Engine';
        pageSubtitle = 'Create promo codes, minimum spend criteria, and expiry dates';
        adminContentNode = <ManageCouponsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_REVIEWS_MODERATION:
      case PageView.MANAGE_REVIEWS:
        pageTitle = 'Student Reviews Moderation';
        pageSubtitle = 'Audit verified purchase ratings and testimonials before publishing';
        adminContentNode = <AdminReviewsModeration onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_REFERRALS:
      case PageView.MANAGE_REFERRALS:
        pageTitle = 'Student Referral Program';
        pageSubtitle = 'Track peer invitations, referral rewards, and payout conversions';
        adminContentNode = <ManageReferralsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_INTEGRATIONS:
        pageTitle = 'Provider Sync Engine & Staging';
        pageSubtitle = 'Manage external feeds, sync logs, and ingestion health';
        adminContentNode = <ManageIntegrationsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_INTEGRATION_DETAIL:
        pageTitle = 'Provider Ingestion Diagnostics';
        pageSubtitle = 'Inspect feed payload and staging logs';
        adminContentNode = (
          <IntegrationDetailPage
            providerId={navParams.providerId || 'prov_vsmart'}
            onNavigate={handleNavigate}
          />
        );
        break;

      case PageView.ADMIN_CHANGE_REVIEW:
        pageTitle = 'Change Review & Staging Queue';
        pageSubtitle = 'Inspect proposed catalog price changes and new draft courses';
        adminContentNode = <ChangeReviewQueuePage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_ALERTS:
        pageTitle = 'Safety Guardrails & Margin Alerts';
        pageSubtitle = 'Automatic triggers for abnormal price spikes or negative margin anomalies';
        adminContentNode = <SafetyAlertsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_AUDIT:
        pageTitle = 'System Audit Trail Logs';
        pageSubtitle = 'Immutable record of admin actions, status transitions, and data modifications';
        adminContentNode = <AdminAuditLogsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_ANALYTICS:
        pageTitle = 'Financial & Business Analytics';
        pageSubtitle = 'P&L metrics, revenue trends, top courses, and average order value breakdown';
        adminContentNode = <AdminAnalyticsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_SETTINGS:
        pageTitle = 'Marketplace Configuration & Settings';
        pageSubtitle = 'System defaults, platform fee percentages, support emails, and store policies';
        adminContentNode = <AdminSettingsPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_IMPORT:
      case PageView.BULK_IMPORT:
        pageTitle = 'Bulk CSV Import Utility';
        pageSubtitle = 'Import batch catalog data from CSV spreadsheets';
        adminContentNode = <BulkImportPage onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_OFFERS:
        pageTitle = 'Promotional Offers & Banners';
        pageSubtitle = 'Configure seasonal discounts and festive banners';
        adminContentNode = <AdminOffers onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_SEO:
        pageTitle = 'SEO & Social Metadata';
        pageSubtitle = 'Configure meta tags, OpenGraph images, and search rankings';
        adminContentNode = <AdminSeoSettings onNavigate={handleNavigate} />;
        break;

      case PageView.ADMIN_ANALYTICS_DASHBOARD:
        pageTitle = 'Deep Analytics Console';
        pageSubtitle = 'Detailed student engagement and conversion funnel metrics';
        adminContentNode = <AdminAnalyticsDashboard onNavigate={handleNavigate} />;
        break;

      default:
        pageTitle = 'Admin Console';
        adminContentNode = <AdminDashboardPage onNavigate={handleNavigate} />;
        break;
    }

    return (
      <AdminLayout
        currentPage={currentPage}
        onNavigate={handleNavigate}
        title={pageTitle}
        subtitle={pageSubtitle}
      >
        {adminContentNode}
      </AdminLayout>
    );
  }

  // Student & Public Facing Views
  const renderPublicPage = () => {
    switch (currentPage) {
      case PageView.HOME:
        return (
          <HomePage
            onNavigate={handleNavigate}
            selectedLevel={selectedLevel}
            onSelectLevel={handleSelectLevel}
          />
        );

      case PageView.ALL_COURSES:
        return (
          <AllCoursesPage
            onNavigate={handleNavigate}
            initialLevel={navParams.level || (selectedLevel === 'All' ? undefined : selectedLevel)}
            initialSearch={navParams.search}
            initialSortBy={navParams.sortBy}
          />
        );

      case PageView.COURSE_DETAILS:
        return (
          <CourseDetailsPage
            courseId={navParams.courseId || 'course-fr-01'}
            onNavigate={handleNavigate}
          />
        );

      case PageView.COMBOS:
        return (
          <CombosPage
            onNavigate={handleNavigate}
            initialLevel={navParams.level || (selectedLevel === 'All' ? undefined : selectedLevel)}
          />
        );

      case PageView.COMBO_DETAILS:
        return (
          <ComboDetailsPage
            comboId={navParams.comboId || 'combo-final-g1'}
            onNavigate={handleNavigate}
          />
        );

      case PageView.FACULTY:
        return (
          <FacultyPage
            onNavigate={handleNavigate}
            highlightFacultyId={navParams.highlightFacultyId}
          />
        );

      case PageView.FACULTY_DETAILS:
      case PageView.FACULTY_PROFILE:
        return (
          <FacultyProfilePage
            facultyId={navParams.facultyId || 'fac_praveen_sharma'}
            onNavigate={handleNavigate}
          />
        );

      case PageView.PROVIDER_PROFILE:
        return (
          <ProviderProfilePage
            providerId={navParams.providerId || 'prov_vsmart'}
            onNavigate={handleNavigate}
          />
        );

      case PageView.COMPARE:
        return <ComparePage onNavigate={handleNavigate} />;

      case PageView.WISHLIST:
        return <WishlistPage onNavigate={handleNavigate} />;

      case PageView.EXAM_HUB:
        return (
          <ExamHubPage
            onNavigate={handleNavigate}
            initialLevel={navParams.level}
            initialAttempt={navParams.attempt}
          />
        );

      case PageView.LOGIN:
        return <LoginPage onNavigate={handleNavigate} />;

      case PageView.REGISTER:
        return <RegisterPage onNavigate={handleNavigate} />;

      case PageView.CART:
        return <CartPage onNavigate={handleNavigate} />;

      case PageView.CHECKOUT:
        return (
          <CheckoutPage
            onNavigate={handleNavigate}
            singleItem={navParams.singleItem}
            itemType={navParams.itemType}
            options={navParams.options}
          />
        );

      case PageView.STUDENT_DASHBOARD:
        return <StudentDashboardPage onNavigate={handleNavigate} />;

      case PageView.MY_ORDERS:
        return <MyOrdersPage onNavigate={handleNavigate} />;

      case PageView.ORDER_TRACKING:
        return (
          <OrderTrackingPage
            onNavigate={handleNavigate}
            orderId={navParams.orderId}
            isNewOrder={navParams.isNewOrder}
          />
        );

      case PageView.PROVIDER_DASHBOARD:
        return <ProviderDashboardPage onNavigate={handleNavigate} />;

      // Content & Legal
      case PageView.UPDATES:
        return <UpdatesPage onNavigate={handleNavigate} initialSlug={navParams.slug} />;

      case PageView.RESOURCES:
        return <ResourcesPage onNavigate={handleNavigate} initialSlug={navParams.slug} />;

      case PageView.OFFERS:
        return <OffersPage onNavigate={handleNavigate} />;

      case PageView.NEED_HELP:
        return <NeedHelpPage onNavigate={handleNavigate} />;

      case PageView.TERMS:
      case PageView.PRIVACY:
      case PageView.REFUND_POLICY:
      case PageView.DISPATCH_POLICY:
      case PageView.LEGAL:
        return <LegalPage onNavigate={handleNavigate} initialTab={currentPage as any} />;

      default:
        return (
          <HomePage
            onNavigate={handleNavigate}
            selectedLevel={selectedLevel}
            onSelectLevel={handleSelectLevel}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-100/60 text-slate-900 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Demo Status Bar */}
      <DemoBanner />

      {/* Primary Sticky Header */}
      <Navbar
        currentPage={currentPage}
        onNavigate={handleNavigate}
        selectedLevel={selectedLevel}
        onSelectLevel={handleSelectLevel}
      />

      {/* Page Content View */}
      <main className="flex-1">
        {renderPublicPage()}
      </main>

      {/* Global Comprehensive Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Floating Student Support Button */}
      <FloatingSupportButton onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
}
