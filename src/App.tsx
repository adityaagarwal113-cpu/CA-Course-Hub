import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { PageView, CALevel } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DemoBanner } from './components/DemoBanner';

// Pages 1-12 (Student & Public Portal)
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
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { MyOrdersPage } from './pages/MyOrdersPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage';

// Pages 13-26 (Admin Suite)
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

export function AppContent() {
  const [currentPage, setCurrentPage] = useState<PageView>('home');
  const [navParams, setNavParams] = useState<any>({});
  const [selectedLevel, setSelectedLevel] = useState<CALevel | 'All'>('All');

  const handleNavigate = (page: PageView, params: any = {}) => {
    setCurrentPage(page);
    setNavParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectLevel = (lvl: CALevel | 'All') => {
    setSelectedLevel(lvl);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return (
          <HomePage
            onNavigate={handleNavigate}
            selectedLevel={selectedLevel}
            onSelectLevel={handleSelectLevel}
          />
        );

      case 'all-courses':
        return (
          <AllCoursesPage
            onNavigate={handleNavigate}
            initialLevel={navParams.level || (selectedLevel === 'All' ? undefined : selectedLevel)}
            initialSearch={navParams.search}
            initialSortBy={navParams.sortBy}
          />
        );

      case 'course-details':
        return (
          <CourseDetailsPage
            courseId={navParams.courseId || 'course-fr-01'}
            onNavigate={handleNavigate}
          />
        );

      case 'combos':
        return (
          <CombosPage
            onNavigate={handleNavigate}
            initialLevel={navParams.level || (selectedLevel === 'All' ? undefined : selectedLevel)}
          />
        );

      case 'combo-details':
        return (
          <ComboDetailsPage
            comboId={navParams.comboId || 'combo-final-g1'}
            onNavigate={handleNavigate}
          />
        );

      case 'faculty':
        return (
          <FacultyPage
            onNavigate={handleNavigate}
            highlightFacultyId={navParams.highlightFacultyId}
          />
        );

      case 'faculty-details':
      case 'faculty-profile':
        return (
          <FacultyProfilePage
            facultyId={navParams.facultyId || 'fac_praveen_sharma'}
            onNavigate={handleNavigate}
          />
        );

      case 'provider-profile':
        return (
          <ProviderProfilePage
            providerId={navParams.providerId || 'prov_vsmart'}
            onNavigate={handleNavigate}
          />
        );

      case 'compare':
        return <ComparePage onNavigate={handleNavigate} />;

      case 'wishlist':
        return <WishlistPage onNavigate={handleNavigate} />;

      case 'login':
        return <LoginPage onNavigate={handleNavigate} />;

      case 'register':
        return <RegisterPage onNavigate={handleNavigate} />;

      case 'cart':
        return <CartPage onNavigate={handleNavigate} />;

      case 'checkout':
        return (
          <CheckoutPage
            onNavigate={handleNavigate}
            singleItem={navParams.singleItem}
            itemType={navParams.itemType}
            options={navParams.options}
          />
        );

      case 'student-dashboard':
        return <StudentDashboardPage onNavigate={handleNavigate} />;

      case 'my-orders':
        return <MyOrdersPage onNavigate={handleNavigate} />;

      case 'order-tracking':
        return (
          <OrderTrackingPage
            onNavigate={handleNavigate}
            orderId={navParams.orderId}
            isNewOrder={navParams.isNewOrder}
          />
        );

      case 'provider-dashboard':
        return <ProviderDashboardPage onNavigate={handleNavigate} />;

      // Admin Pages
      case 'admin-dashboard':
        return <AdminDashboardPage onNavigate={handleNavigate} />;

      case 'admin-courses':
        return <ManageCoursesPage onNavigate={handleNavigate} />;

      case 'admin-combos':
        return <ManageCombosPage onNavigate={handleNavigate} />;

      case 'admin-faculties':
        return <ManageFacultiesPage onNavigate={handleNavigate} />;

      case 'admin-providers':
        return <ManageProvidersPage onNavigate={handleNavigate} />;

      case 'admin-coupons':
        return <ManageCouponsPage onNavigate={handleNavigate} />;

      case 'admin-reviews':
        return <ManageReviewsPage onNavigate={handleNavigate} />;

      case 'admin-referrals':
        return <ManageReferralsPage onNavigate={handleNavigate} />;

      case 'admin-import':
        return <BulkImportPage onNavigate={handleNavigate} />;

      case 'admin-bulk-pricing':
        return <BulkPricingPage onNavigate={handleNavigate} />;

      case 'admin-settings':
        return <AdminSettingsPage onNavigate={handleNavigate} />;

      case 'admin-audit-logs':
        return <AdminAuditLogsPage onNavigate={handleNavigate} />;

      case 'admin-analytics':
        return <AdminAnalyticsPage onNavigate={handleNavigate} />;

      case 'admin-integrations':
        return <ManageIntegrationsPage onNavigate={handleNavigate} />;

      case 'admin-integration-detail':
        return (
          <IntegrationDetailPage
            providerId={navParams.providerId || 'prov_vsmart'}
            onNavigate={handleNavigate}
          />
        );

      case 'admin-change-review':
        return <ChangeReviewQueuePage onNavigate={handleNavigate} />;

      case 'admin-safety-alerts':
        return <SafetyAlertsPage onNavigate={handleNavigate} />;

      case 'admin-orders':
        return (
          <ManageOrdersPage
            onNavigate={handleNavigate}
            highlightOrderId={navParams.highlightOrderId}
          />
        );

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
      {/* Top Demo Status & Firebase Architecture Bar */}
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
        {renderPage()}
      </main>

      {/* Global Comprehensive Footer */}
      <Footer onNavigate={handleNavigate} />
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
