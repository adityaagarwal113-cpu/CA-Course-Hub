import React, { useState, useEffect, useRef } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Layers, 
  Users, 
  Building2, 
  ShoppingCart, 
  CreditCard, 
  RotateCcw, 
  LifeBuoy, 
  GraduationCap, 
  Star, 
  Image as ImageIcon, 
  Menu as MenuIcon, 
  Tag, 
  Share2, 
  Sparkles, 
  TrendingUp, 
  Cpu, 
  ShieldAlert, 
  History, 
  Settings, 
  Search, 
  Bell, 
  LogOut, 
  ExternalLink, 
  ChevronDown, 
  ChevronRight, 
  ShieldCheck, 
  X, 
  AlertCircle,
  Clock,
  DollarSign,
  UserCheck,
  Zap,
  Sliders,
  FileSpreadsheet
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { PageView, AdminRole, SupportTicket, Order } from '../../types';
import { DataService } from '../../services/dataService';

interface AdminLayoutProps {
  currentPage: PageView;
  onNavigate: (page: PageView, params?: Record<string, any>) => void;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
}

interface NavSection {
  label: string;
  items: {
    id: PageView;
    label: string;
    icon: React.ElementType;
    badge?: number | string;
    badgeColor?: string;
    requiredRoles?: AdminRole[];
  }[];
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPage,
  onNavigate,
  children,
  title,
  subtitle,
  actions
}) => {
  const { user, logout, switchRole, adminRole, setAdminRole, hasPermission } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<any>(null);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  // Real-time badge counts
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);
  const [openTicketsCount, setOpenTicketsCount] = useState(0);
  const [pendingRefundsCount, setPendingRefundsCount] = useState(0);
  const [anomalyCount, setAnomalyCount] = useState(0);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const roleRef = useRef<HTMLDivElement>(null);

  const refreshBadges = () => {
    try {
      const pendingOrders = DataService.getPendingPayments();
      setPendingPaymentsCount(pendingOrders.length);

      const tickets = DataService.getSupportTickets().filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS');
      setOpenTicketsCount(tickets.length);

      const refunds = DataService.getRefundRequests().filter(r => r.status === 'REQUESTED' || r.status === 'PROCESSING');
      setPendingRefundsCount(refunds.length);

      const anomalies = typeof (DataService as any).getAnomalyAlerts === 'function' 
        ? (DataService as any).getAnomalyAlerts().filter((a: any) => !a.acknowledged) 
        : [];
      setAnomalyCount(anomalies.length);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    refreshBadges();
    const unsub = DataService.subscribeToData(refreshBadges);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  // Global search handler
  useEffect(() => {
    if (!globalSearchQuery.trim()) {
      setSearchResults(null);
      return;
    }
    const results = DataService.globalAdminSearch(globalSearchQuery);
    setSearchResults(results);
  }, [globalSearchQuery]);

  // Click outside listeners
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false);
      }
      if (roleRef.current && !roleRef.current.contains(event.target as Node)) {
        setIsRoleDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navSections: NavSection[] = [
    {
      label: 'Core Operations',
      items: [
        { id: PageView.ADMIN_DASHBOARD, label: 'Control Center', icon: LayoutDashboard },
        { id: PageView.ADMIN_ANALYTICS, label: 'Financials & Revenue', icon: TrendingUp, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] },
      ]
    },
    {
      label: 'Catalog & Curriculum',
      items: [
        { id: PageView.ADMIN_COURSES, label: 'Courses Master', icon: BookOpen, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
        { id: PageView.ADMIN_COMBOS, label: 'Combo Packages', icon: Layers, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
        { id: PageView.ADMIN_FACULTIES, label: 'Faculty Mentors', icon: Users, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
        { id: PageView.ADMIN_PROVIDERS, label: 'Academies & Providers', icon: Building2, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'PROVIDER_MANAGER'] },
        { id: PageView.ADMIN_BULK_PRICING, label: 'Bulk Pricing & Margins', icon: DollarSign, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] },
      ]
    },
    {
      label: 'Sales & Fulfillment',
      items: [
        { 
          id: PageView.ADMIN_ORDERS, 
          label: 'Orders & Tracking', 
          icon: ShoppingCart,
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'ORDER_MANAGER', 'FINANCE_MANAGER'] 
        },
        { 
          id: PageView.ADMIN_PAYMENTS, 
          label: 'Payment & UTR Verification', 
          icon: CreditCard, 
          badge: pendingPaymentsCount > 0 ? pendingPaymentsCount : undefined,
          badgeColor: 'bg-amber-500 text-white',
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'ORDER_MANAGER', 'FINANCE_MANAGER'] 
        },
        { 
          id: PageView.ADMIN_REFUNDS, 
          label: 'Refunds & Returns', 
          icon: RotateCcw,
          badge: pendingRefundsCount > 0 ? pendingRefundsCount : undefined,
          badgeColor: 'bg-rose-500 text-white',
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] 
        },
        { 
          id: PageView.ADMIN_SETTLEMENTS, 
          label: 'Provider Settlements', 
          icon: FileSpreadsheet,
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] 
        }
      ]
    },
    {
      label: 'Support & Students',
      items: [
        { 
          id: PageView.ADMIN_SUPPORT, 
          label: 'Support Tickets', 
          icon: LifeBuoy,
          badge: openTicketsCount > 0 ? openTicketsCount : undefined,
          badgeColor: 'bg-blue-600 text-white',
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'SUPPORT_MANAGER'] 
        },
        { 
          id: PageView.ADMIN_STUDENTS, 
          label: 'Student Directory', 
          icon: GraduationCap,
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'SUPPORT_MANAGER', 'ORDER_MANAGER'] 
        },
        { 
          id: PageView.ADMIN_REVIEWS_MODERATION, 
          label: 'Reviews Moderation', 
          icon: Star,
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER', 'SUPPORT_MANAGER'] 
        }
      ]
    },
    {
      label: 'Marketing & CMS',
      items: [
        { id: PageView.ADMIN_BANNERS, label: 'Hero Banners & Sliders', icon: ImageIcon, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
        { id: PageView.ADMIN_NAVIGATION, label: 'Navigation & Menu Builder', icon: Sliders, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
        { id: PageView.ADMIN_COUPONS, label: 'Coupons & Discounts', icon: Tag, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] },
        { id: PageView.ADMIN_OFFERS, label: 'Promotional Offers', icon: Sparkles, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
        { id: PageView.ADMIN_REFERRALS, label: 'Referral Program', icon: Share2, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] },
        { id: PageView.ADMIN_SEO, label: 'SEO & Metadata', icon: Sparkles, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER'] },
      ]
    },
    {
      label: 'System & Security',
      items: [
        { id: PageView.ADMIN_INTEGRATIONS, label: 'Provider Sync Engine', icon: Cpu, requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'PROVIDER_MANAGER'] },
        { 
          id: PageView.ADMIN_ALERTS, 
          label: 'Safety & Price Anomalies', 
          icon: ShieldAlert,
          badge: anomalyCount > 0 ? anomalyCount : undefined,
          badgeColor: 'bg-rose-600 text-white',
          requiredRoles: ['SUPER_ADMIN', 'ADMIN', 'FINANCE_MANAGER'] 
        },
        { id: PageView.ADMIN_AUDIT, label: 'Audit Trail Logs', icon: History, requiredRoles: ['SUPER_ADMIN', 'ADMIN'] },
        { id: PageView.ADMIN_USERS, label: 'Admin Roles & RBAC', icon: UserCheck, requiredRoles: ['SUPER_ADMIN'] },
        { id: PageView.ADMIN_SETTINGS, label: 'Marketplace Settings', icon: Settings, requiredRoles: ['SUPER_ADMIN', 'ADMIN'] },
      ]
    }
  ];

  const adminRolesList: { id: AdminRole; label: string; desc: string }[] = [
    { id: 'SUPER_ADMIN', label: 'Super Administrator', desc: 'Unrestricted full access across all operations' },
    { id: 'ADMIN', label: 'General Admin', desc: 'Standard business control without system role deletion' },
    { id: 'FINANCE_MANAGER', label: 'Finance Manager', desc: 'Payments, settlements, margins, refunds & pricing' },
    { id: 'ORDER_MANAGER', label: 'Order Manager', desc: 'Order fulfillment, tracking, and UTR verifications' },
    { id: 'SUPPORT_MANAGER', label: 'Support Lead', desc: 'Student tickets, inquiries, reviews & student directory' },
    { id: 'CONTENT_MANAGER', label: 'Content Manager', desc: 'Courses, combos, faculties, banners & CMS' },
    { id: 'PROVIDER_MANAGER', label: 'Provider Manager', desc: 'Academies, partner sync & staging products' }
  ];

  const handleSelectSearchResult = (type: string, id: string) => {
    setIsSearchOpen(false);
    setGlobalSearchQuery('');
    switch (type) {
      case 'order':
        onNavigate(PageView.ADMIN_ORDERS, { selectedOrderId: id });
        break;
      case 'student':
        onNavigate(PageView.ADMIN_STUDENTS, { searchEmail: id });
        break;
      case 'course':
        onNavigate(PageView.ADMIN_COURSES, { editCourseId: id });
        break;
      case 'ticket':
        onNavigate(PageView.ADMIN_SUPPORT, { selectedTicketId: id });
        break;
      case 'refund':
        onNavigate(PageView.ADMIN_REFUNDS, { selectedRefundId: id });
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-600 selection:text-white">
      {/* Top Banner Notice */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-indigo-950 border-b border-indigo-900/40 px-4 py-1.5 text-xs flex items-center justify-between">
        <div className="flex items-center gap-2 text-indigo-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-semibold tracking-wide uppercase text-[10px] bg-indigo-900/60 px-1.5 py-0.5 rounded border border-indigo-700/50">SECURE ADMIN ENVIRONMENT</span>
          <span className="hidden sm:inline text-slate-400">CA Course Hub Business Operations Console v7.0</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onNavigate(PageView.HOME)}
            className="flex items-center gap-1 text-slate-300 hover:text-white transition-colors text-xs font-medium"
          >
            <span>Live Student Store</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Desktop */}
        <aside className="w-72 bg-slate-900/90 border-r border-slate-800/80 flex-col shrink-0 hidden lg:flex">
          {/* Brand Header */}
          <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-900/30 ring-1 ring-white/20">
                CA
              </div>
              <div>
                <h1 className="font-bold text-sm text-white tracking-tight">Admin Console</h1>
                <p className="text-[11px] text-indigo-400 font-medium">Enterprise Control Hub</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 custom-scrollbar">
            {navSections.map((section, idx) => {
              // Filter items based on current active admin role
              const visibleItems = section.items.filter(item => {
                if (!item.requiredRoles) return true;
                return hasPermission(item.requiredRoles);
              });

              if (visibleItems.length === 0) return null;

              return (
                <div key={section.label} className="space-y-1">
                  <h2 className="px-3 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    {section.label}
                  </h2>
                  <div className="space-y-0.5 pt-1">
                    {visibleItems.map(item => {
                      const Icon = item.icon;
                      const isActive = currentPage === item.id;

                      return (
                        <button
                          key={item.id}
                          id={`admin-nav-${item.id}`}
                          onClick={() => onNavigate(item.id)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                            isActive
                              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50 font-semibold'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                            <span className="truncate">{item.label}</span>
                          </div>
                          {item.badge !== undefined && (
                            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold shrink-0 ${item.badgeColor || 'bg-slate-700 text-slate-200'}`}>
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Admin User Footer Box */}
          <div className="p-3 border-t border-slate-800/80 bg-slate-950/40">
            <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center font-bold text-white text-xs shrink-0 ring-1 ring-white/20">
                  {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'A'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{user?.displayName || 'Administrator'}</p>
                  <p className="text-[10px] text-indigo-400 truncate font-mono">{adminRole.replace('_', ' ')}</p>
                </div>
              </div>
              <button
                id="btn-admin-logout"
                onClick={() => {
                  logout();
                  onNavigate(PageView.HOME);
                }}
                title="Log Out"
                className="p-1.5 rounded-md text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-xs" onClick={() => setIsMobileMenuOpen(false)} />
            <div className="relative w-72 max-w-[85vw] bg-slate-900 border-r border-slate-800 flex flex-col z-10">
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white">CA</div>
                  <span className="font-bold text-sm text-white">Admin Hub</span>
                </div>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-slate-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-4">
                {navSections.map((section) => (
                  <div key={`mobile-sec-${section.label}`} className="space-y-1">
                    <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">{section.label}</p>
                    {section.items.map(item => {
                      const Icon = item.icon;
                      const isActive = currentPage === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            onNavigate(item.id);
                            setIsMobileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium ${
                            isActive ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4" />
                            <span>{item.label}</span>
                          </div>
                          {item.badge !== undefined && (
                            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || 'bg-slate-700'}`}>
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Top Operational Header */}
          <header className="h-16 bg-slate-900/90 border-b border-slate-800/80 px-4 lg:px-8 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <MenuIcon className="w-5 h-5" />
              </button>

              {/* Global Search Bar */}
              <div ref={searchRef} className="relative max-w-md w-full">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="admin-global-search-input"
                    type="text"
                    placeholder="Search Order #, Student, UTR, Course, Ticket, Refund..."
                    value={globalSearchQuery}
                    onFocus={() => setIsSearchOpen(true)}
                    onChange={(e) => {
                      setGlobalSearchQuery(e.target.value);
                      setIsSearchOpen(true);
                    }}
                    className="w-full pl-9 pr-8 py-1.5 bg-slate-950/60 border border-slate-700/70 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                  />
                  {globalSearchQuery && (
                    <button
                      onClick={() => {
                        setGlobalSearchQuery('');
                        setSearchResults(null);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Global Search Dropdown */}
                {isSearchOpen && searchResults && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto custom-scrollbar">
                    {/* Orders */}
                    {searchResults.orders?.length > 0 && (
                      <div className="p-2 border-b border-slate-800">
                        <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Orders ({searchResults.orders.length})</p>
                        {searchResults.orders.map((o: Order) => (
                          <button
                            key={o.orderId}
                            onClick={() => handleSelectSearchResult('order', o.orderId)}
                            className="w-full text-left p-2 rounded-lg hover:bg-slate-800 flex items-center justify-between text-xs group"
                          >
                            <div>
                              <p className="font-semibold text-white group-hover:text-indigo-400">{o.orderId} — {o.studentName}</p>
                              <p className="text-[11px] text-slate-400">₹{(o.finalPayableAmount || o.totalPartnerPrice)?.toLocaleString('en-IN')} • {o.status} • {o.items.length} items</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Students */}
                    {searchResults.students?.length > 0 && (
                      <div className="p-2 border-b border-slate-800">
                        <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Students ({searchResults.students.length})</p>
                        {searchResults.students.map((s: any) => (
                          <button
                            key={s.email}
                            onClick={() => handleSelectSearchResult('student', s.email)}
                            className="w-full text-left p-2 rounded-lg hover:bg-slate-800 flex items-center justify-between text-xs group"
                          >
                            <div>
                              <p className="font-semibold text-white group-hover:text-indigo-400">{s.name}</p>
                              <p className="text-[11px] text-slate-400">{s.email} • {s.phone || 'No phone'} • {s.totalOrders} orders</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Tickets */}
                    {searchResults.tickets?.length > 0 && (
                      <div className="p-2 border-b border-slate-800">
                        <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Support Tickets ({searchResults.tickets.length})</p>
                        {searchResults.tickets.map((t: SupportTicket) => (
                          <button
                            key={t.id}
                            onClick={() => handleSelectSearchResult('ticket', t.id)}
                            className="w-full text-left p-2 rounded-lg hover:bg-slate-800 flex items-center justify-between text-xs group"
                          >
                            <div>
                              <p className="font-semibold text-white group-hover:text-indigo-400">{t.ticketNumber}: {t.subject}</p>
                              <p className="text-[11px] text-slate-400">{t.studentName} • {t.status} • {t.category}</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Courses */}
                    {searchResults.courses?.length > 0 && (
                      <div className="p-2 border-b border-slate-800">
                        <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">Courses ({searchResults.courses.length})</p>
                        {searchResults.courses.map((c: any) => (
                          <button
                            key={c.courseId}
                            onClick={() => handleSelectSearchResult('course', c.courseId)}
                            className="w-full text-left p-2 rounded-lg hover:bg-slate-800 flex items-center justify-between text-xs group"
                          >
                            <div>
                              <p className="font-semibold text-white group-hover:text-indigo-400">{c.courseName}</p>
                              <p className="text-[11px] text-slate-400">{c.facultyName} • {c.level} • ₹{c.partnerPrice?.toLocaleString('en-IN')}</p>
                            </div>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white" />
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.orders?.length === 0 && searchResults.students?.length === 0 && searchResults.tickets?.length === 0 && searchResults.courses?.length === 0 && (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        No matches found for "{globalSearchQuery}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Action Icons */}
            <div className="flex items-center gap-3">
              {/* Role Switcher Sandbox Selector */}
              <div ref={roleRef} className="relative">
                <button
                  id="admin-role-switcher-btn"
                  onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-indigo-950/60 border border-indigo-800/60 hover:bg-indigo-900/60 text-indigo-300 text-xs font-semibold transition-all"
                  title="Simulate / Switch Admin Role Permission"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                  <span className="hidden sm:inline">{adminRole.replace('_', ' ')}</span>
                  <ChevronDown className="w-3 h-3 text-indigo-400" />
                </button>

                {isRoleDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50">
                    <p className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800">
                      Simulate Operational Role (RBAC)
                    </p>
                    <div className="space-y-1 pt-1.5 max-h-80 overflow-y-auto">
                      {adminRolesList.map(r => (
                        <button
                          key={r.id}
                          onClick={() => {
                            setAdminRole(r.id);
                            setIsRoleDropdownOpen(false);
                          }}
                          className={`w-full text-left p-2 rounded-lg text-xs transition-colors flex items-start justify-between ${
                            adminRole === r.id ? 'bg-indigo-600 text-white' : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          <div>
                            <p className="font-semibold">{r.label}</p>
                            <p className={`text-[10px] ${adminRole === r.id ? 'text-indigo-200' : 'text-slate-400'}`}>{r.desc}</p>
                          </div>
                          {adminRole === r.id && <span className="text-[10px] font-bold bg-white/20 px-1.5 py-0.5 rounded">Active</span>}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Notification Hub */}
              <div ref={notifRef} className="relative">
                <button
                  id="admin-notifications-btn"
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <Bell className="w-4 h-4" />
                  {(pendingPaymentsCount > 0 || openTicketsCount > 0 || anomalyCount > 0) && (
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  )}
                </button>

                {isNotificationsOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-3 z-50 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <p className="font-bold text-xs text-white">Actionable Operational Alerts</p>
                      <span className="text-[10px] text-indigo-400 font-mono">Live Sync</span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {pendingPaymentsCount > 0 && (
                        <div 
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            onNavigate(PageView.ADMIN_PAYMENTS);
                          }}
                          className="p-2.5 rounded-lg bg-amber-950/30 border border-amber-800/40 hover:bg-amber-900/30 cursor-pointer flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-amber-400 shrink-0" />
                            <div>
                              <p className="font-semibold text-amber-200">{pendingPaymentsCount} Payments Pending UTR Verification</p>
                              <p className="text-[10px] text-amber-400/80">Review submitted bank reference codes</p>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
                        </div>
                      )}

                      {openTicketsCount > 0 && (
                        <div 
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            onNavigate(PageView.ADMIN_SUPPORT);
                          }}
                          className="p-2.5 rounded-lg bg-blue-950/30 border border-blue-800/40 hover:bg-blue-900/30 cursor-pointer flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <LifeBuoy className="w-4 h-4 text-blue-400 shrink-0" />
                            <div>
                              <p className="font-semibold text-blue-200">{openTicketsCount} Support Inquiries Awaiting Response</p>
                              <p className="text-[10px] text-blue-400/80">Student serial keys & queries</p>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-blue-400" />
                        </div>
                      )}

                      {anomalyCount > 0 && (
                        <div 
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            onNavigate(PageView.ADMIN_ALERTS);
                          }}
                          className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-800/40 hover:bg-rose-900/30 cursor-pointer flex items-center justify-between"
                        >
                          <div className="flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            <div>
                              <p className="font-semibold text-rose-200">{anomalyCount} Safety / Price Spike Anomalies</p>
                              <p className="text-[10px] text-rose-400/80">Auto-halted provider products</p>
                            </div>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-rose-400" />
                        </div>
                      )}

                      {pendingPaymentsCount === 0 && openTicketsCount === 0 && anomalyCount === 0 && (
                        <div className="py-4 text-center text-slate-400">
                          <ShieldCheck className="w-8 h-8 mx-auto text-emerald-400 mb-1" />
                          <p className="text-xs font-medium text-slate-300">All systems optimal</p>
                          <p className="text-[10px] text-slate-500">Zero pending queues or alerts.</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>

          {/* Page Content Body */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6 custom-scrollbar">
            {/* Title / Action Header */}
            {(title || actions) && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
                <div>
                  {title && <h2 className="text-xl lg:text-2xl font-bold text-white tracking-tight">{title}</h2>}
                  {subtitle && <p className="text-xs lg:text-sm text-slate-400 mt-0.5">{subtitle}</p>}
                </div>
                {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
              </div>
            )}

            {children}
          </main>
        </div>
      </div>
    </div>
  );
};
