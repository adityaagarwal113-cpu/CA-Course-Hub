import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Layers, 
  Users, 
  Building2, 
  DollarSign, 
  Sparkles, 
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  CreditCard,
  RotateCcw,
  LifeBuoy,
  GraduationCap,
  AlertTriangle,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  FileSpreadsheet,
  Download
} from 'lucide-react';
import { PageView, Order, SupportTicket, RefundRequest } from '../../types';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

interface AdminDashboardPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const { adminRole } = useAuth();
  const [analytics, setAnalytics] = useState<any>(null);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [openTickets, setOpenTickets] = useState<SupportTicket[]>([]);
  const [pendingRefunds, setPendingRefunds] = useState<RefundRequest[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Core Phase 7A Database Counts
  const [totalStudents, setTotalStudents] = useState(0);
  const [totalCourses, setTotalCourses] = useState(0);
  const [totalCombos, setTotalCombos] = useState(0);
  const [totalFaculties, setTotalFaculties] = useState(0);
  const [totalProviders, setTotalProviders] = useState(0);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [pendingPaymentsCount, setPendingPaymentsCount] = useState(0);
  const [activationPendingCount, setActivationPendingCount] = useState(0);

  const loadDashboardData = () => {
    const fin = DataService.getFinancialAnalytics('30d');
    setAnalytics(fin);

    const pending = DataService.getPendingPayments();
    setPendingOrders(pending);
    setPendingPaymentsCount(pending.length);

    const tickets = DataService.getSupportTickets().filter(t => t.status === 'OPEN' || t.status === 'IN_PROGRESS');
    setOpenTickets(tickets);

    const refunds = DataService.getRefundRequests().filter(r => r.status === 'REQUESTED' || r.status === 'PROCESSING');
    setPendingRefunds(refunds);

    const allOrders = DataService.getOrders();
    setRecentOrders(allOrders.slice(0, 6));

    // Calculate core entity counts directly from real database
    setTotalStudents(DataService.getAllStudents().length);
    setTotalCourses(DataService.getCourses().length);
    setTotalCombos(DataService.getCombos().length);
    setTotalFaculties(DataService.getFaculties().length);
    setTotalProviders(DataService.getProviders().length);

    // Calculate pending operational states
    const pendingOrd = allOrders.filter(o => 
      o.status === 'PAYMENT_PENDING' || 
      (o.status as string) === 'ORDER_PLACED' || 
      o.status === 'Pending' || 
      o.status === 'pending'
    );
    setPendingOrdersCount(pendingOrd.length);

    const actPending = allOrders.filter(o => 
      o.status === 'ORDER_CONFIRMED' || 
      o.status === 'PAYMENT_SUCCESSFUL' || 
      o.status === 'COURSE_ACTIVATION_PENDING' ||
      (o.status as string) === 'PAID' || 
      o.items.some(i => i.activationStatus === 'PENDING')
    );
    setActivationPendingCount(actPending.length);
  };

  useEffect(() => {
    loadDashboardData();
    const unsub = DataService.subscribeToData(loadDashboardData);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleVerifyUtr = (orderId: string) => {
    DataService.verifyOrderPayment(orderId, 'Aditya (Admin)');
    loadDashboardData();
  };

  const handleDownloadFinancialSummary = () => {
    const csv = DataService.exportFinancialSummaryToCSV('30d');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `financial-summary-30d-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Top Banner Overview */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/80 to-slate-900 border border-slate-800 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-indigo-400/30 uppercase tracking-wide">
                Live Operations Center
              </span>
              <span className="text-xs text-slate-400">Phase 7 Enterprise Engine</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-black text-white tracking-tight">
              Marketplace Command Console
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              End-to-end management of courses, faculty partnerships, verified UTR payments, order fulfillment forwarding, and student support.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleDownloadFinancialSummary}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl border border-slate-700 shadow-sm transition-all"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span>Export P&L Report</span>
            </button>
            <button
              onClick={() => onNavigate(PageView.ADMIN_COURSES, { isCreating: true })}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-900/30 transition-all"
            >
              + Add New Course
            </button>
          </div>
        </div>
      </div>

      {/* Core Entity Database Cards (Phase 7A Specification) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Core Directory & Catalog Database</h3>
          <span className="text-[11px] text-slate-500">Live verified database entities</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Total Students */}
          <div 
            onClick={() => onNavigate(PageView.ADMIN_STUDENTS)}
            className="bg-slate-900/90 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.01] shadow-sm space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 group-hover:text-indigo-400 transition-colors">Total Students</span>
              <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
                <GraduationCap className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white">{totalStudents}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>View Directory</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Total Courses */}
          <div 
            onClick={() => onNavigate(PageView.ADMIN_COURSES)}
            className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.01] shadow-sm space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 group-hover:text-emerald-400 transition-colors">Total Courses</span>
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white">{totalCourses}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Manage Catalog</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Total Combos */}
          <div 
            onClick={() => onNavigate(PageView.ADMIN_COMBOS)}
            className="bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.01] shadow-sm space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 group-hover:text-amber-400 transition-colors">Total Combos</span>
              <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white">{totalCombos}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Manage Bundles</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Total Faculties */}
          <div 
            onClick={() => onNavigate(PageView.ADMIN_FACULTIES)}
            className="bg-slate-900/90 border border-slate-800 hover:border-purple-500/50 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.01] shadow-sm space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 group-hover:text-purple-400 transition-colors">Total Faculties</span>
              <div className="w-7 h-7 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white">{totalFaculties}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Faculty Profiles</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>

          {/* Total Providers */}
          <div 
            onClick={() => onNavigate(PageView.ADMIN_PROVIDERS)}
            className="bg-slate-900/90 border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-4 cursor-pointer transition-all hover:scale-[1.01] shadow-sm space-y-2 group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400 group-hover:text-cyan-400 transition-colors">Total Providers</span>
              <div className="w-7 h-7 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white">{totalProviders}</p>
            <div className="flex items-center justify-between text-[10px] text-slate-500 font-medium">
              <span>Partner Academies</span>
              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </div>
      </div>

      {/* Operational Triage Queues */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div 
          onClick={() => onNavigate(PageView.ADMIN_ORDERS)}
          className={`border rounded-2xl p-4 cursor-pointer transition-all flex items-center justify-between ${
            pendingOrdersCount > 0 
              ? 'bg-amber-950/30 border-amber-800/60 hover:bg-amber-900/30' 
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-white">{pendingOrdersCount}</span>
                <span className="text-xs font-bold text-amber-200">Pending Orders</span>
              </div>
              <p className="text-[11px] text-slate-400">Checkout initiated / awaiting completion</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </div>

        <div 
          onClick={() => onNavigate(PageView.ADMIN_PAYMENTS)}
          className={`border rounded-2xl p-4 cursor-pointer transition-all flex items-center justify-between ${
            pendingPaymentsCount > 0 
              ? 'bg-emerald-950/30 border-emerald-800/60 hover:bg-emerald-900/30' 
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-white">{pendingPaymentsCount}</span>
                <span className="text-xs font-bold text-emerald-200">Pending Payments</span>
              </div>
              <p className="text-[11px] text-slate-400">Awaiting UTR audit & approval</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </div>

        <div 
          onClick={() => onNavigate(PageView.ADMIN_ORDERS)}
          className={`border rounded-2xl p-4 cursor-pointer transition-all flex items-center justify-between ${
            activationPendingCount > 0 
              ? 'bg-blue-950/30 border-blue-800/60 hover:bg-blue-900/30' 
              : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center border border-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-white">{activationPendingCount}</span>
                <span className="text-xs font-bold text-blue-200">Activation Pending</span>
              </div>
              <p className="text-[11px] text-slate-400">Paid orders awaiting LMS key dispatch</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </div>
      </div>

      {/* Action Required Alert Banners (If any items pending) */}
      {(pendingOrders.length > 0 || openTickets.length > 0 || pendingRefunds.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pendingOrders.length > 0 && (
            <div 
              onClick={() => onNavigate(PageView.ADMIN_PAYMENTS)}
              className="bg-amber-950/40 border border-amber-800/60 rounded-xl p-4 cursor-pointer hover:bg-amber-900/40 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-amber-200">{pendingOrders.length} Payments Awaiting UTR Verification</h4>
                  <p className="text-[11px] text-amber-400/80">Click to inspect and confirm payments</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
            </div>
          )}

          {openTickets.length > 0 && (
            <div 
              onClick={() => onNavigate(PageView.ADMIN_SUPPORT)}
              className="bg-blue-950/40 border border-blue-800/60 rounded-xl p-4 cursor-pointer hover:bg-blue-900/40 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <LifeBuoy className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-blue-200">{openTickets.length} Open Student Support Tickets</h4>
                  <p className="text-[11px] text-blue-400/80">Pending student serial keys & inquiries</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
            </div>
          )}

          {pendingRefunds.length > 0 && (
            <div 
              onClick={() => onNavigate(PageView.ADMIN_REFUNDS)}
              className="bg-rose-950/40 border border-rose-800/60 rounded-xl p-4 cursor-pointer hover:bg-rose-900/40 transition-all flex items-center justify-between group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-rose-200">{pendingRefunds.length} Refund Requests Pending</h4>
                  <p className="text-[11px] text-rose-400/80">Process cancellation requests</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-rose-400 group-hover:translate-x-1 transition-transform" />
            </div>
          )}
        </div>
      )}

      {/* Real Financial Pulse Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Gross Sales */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Gross Sales (30 Days)</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">₹{analytics?.grossSales?.toLocaleString('en-IN') || 0}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Net: ₹{analytics?.netRevenue?.toLocaleString('en-IN') || 0}</span>
          </div>
        </div>

        {/* Gross Margin */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Marketplace Margin</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-400 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">₹{analytics?.grossMargin?.toLocaleString('en-IN') || 0}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-indigo-400 font-medium">
            <span>Avg margin: {analytics?.grossMarginPercent?.toFixed(1) || 15}%</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Orders Placed</span>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">{analytics?.totalOrders || 0}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
            <span>AOV: ₹{analytics?.averageOrderValue?.toLocaleString('en-IN') || 0}</span>
          </div>
        </div>

        {/* Student Savings Delivered */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Student Discounts</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white">₹{analytics?.totalDiscounts?.toLocaleString('en-IN') || 0}</p>
          <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-medium">
            <span>Coupons: ₹{analytics?.totalCouponDiscounts?.toLocaleString('en-IN') || 0}</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Recent Orders Feed & Top Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Orders & Quick Verification */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-base text-white">Recent Student Orders</h3>
              <p className="text-xs text-slate-400">Real-time purchase stream & UTR verification queue</p>
            </div>
            <button
              onClick={() => onNavigate(PageView.ADMIN_ORDERS)}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              <span>View All Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {recentOrders.map(order => {
              const isPendingUtr = order.status === 'PAYMENT_SUBMITTED' || (order.utrNumber && !order.paymentVerifiedAt && order.payment?.paymentStatus !== 'PAID');
              const isConfirmed = order.status === 'ORDER_CONFIRMED' || order.status === 'PAID' || order.status === 'COURSE_ACTIVATED' || order.status === 'COMPLETED';

              return (
                <div 
                  key={order.orderId}
                  className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-indigo-300">{order.orderId}</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isPendingUtr ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                        isConfirmed ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                        'bg-slate-800 text-slate-300'
                      }`}>
                        {order.status}
                      </span>
                      {order.utrNumber && (
                        <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                          UTR: {order.utrNumber}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-white font-medium truncate">{order.studentName} ({order.studentEmail})</p>
                    <p className="text-[11px] text-slate-400">
                      {order.items.length} Course(s) • ₹{(order.finalPayableAmount || order.totalPartnerPrice)?.toLocaleString('en-IN')} • {new Date(order.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isPendingUtr && (
                      <button
                        onClick={() => handleVerifyUtr(order.orderId)}
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
                      >
                        Approve UTR
                      </button>
                    )}
                    <button
                      onClick={() => onNavigate(PageView.ADMIN_ORDERS, { selectedOrderId: order.orderId })}
                      className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium rounded-lg border border-slate-700 transition-all"
                    >
                      Details
                    </button>
                  </div>
                </div>
              );
            })}

            {recentOrders.length === 0 && (
              <div className="py-8 text-center text-slate-500 text-xs">
                No orders recorded yet.
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Top Performers & Quick Hub Shortcuts */}
        <div className="space-y-6">
          {/* Top Courses */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-white">Top Performing Courses</h3>
              <button onClick={() => onNavigate(PageView.ADMIN_ANALYTICS)} className="text-[11px] text-indigo-400 hover:underline">
                Analytics
              </button>
            </div>
            <div className="space-y-3">
              {analytics?.topCourses?.slice(0, 4).map((c: any, i: number) => (
                <div key={c.courseId} className="flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-2">
                    <p className="font-semibold text-slate-200 truncate">{i + 1}. {c.title}</p>
                    <p className="text-[10px] text-slate-400">{c.unitsSold} enrollments</p>
                  </div>
                  <span className="font-bold text-emerald-400 shrink-0">₹{c.revenue?.toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Operations Matrix */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-sm text-white border-b border-slate-800 pb-3">Quick Navigation Shortcuts</h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                onClick={() => onNavigate(PageView.ADMIN_PAYMENTS)}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/20 text-left transition-all group"
              >
                <CreditCard className="w-4 h-4 text-amber-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-200">Payments & UTR</p>
                <p className="text-[10px] text-slate-500">Verify submissions</p>
              </button>

              <button
                onClick={() => onNavigate(PageView.ADMIN_SUPPORT)}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/20 text-left transition-all group"
              >
                <LifeBuoy className="w-4 h-4 text-blue-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-200">Support Desk</p>
                <p className="text-[10px] text-slate-500">Inquiry tickets</p>
              </button>

              <button
                onClick={() => onNavigate(PageView.ADMIN_STUDENTS)}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/20 text-left transition-all group"
              >
                <GraduationCap className="w-4 h-4 text-purple-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-200">Student Directory</p>
                <p className="text-[10px] text-slate-500">Student accounts</p>
              </button>

              <button
                onClick={() => onNavigate(PageView.ADMIN_SETTLEMENTS)}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-indigo-500/50 hover:bg-indigo-950/20 text-left transition-all group"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 mb-1.5 group-hover:scale-110 transition-transform" />
                <p className="font-semibold text-slate-200">Settlements</p>
                <p className="text-[10px] text-slate-500">Partner payouts</p>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* System Reset / Diagnostic Footer */}
      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
        <div className="text-slate-400">
          <span className="font-semibold text-slate-300">Local Sandbox State:</span> Seeding loaded with mock courses, combos, faculty catalogs, orders, support tickets, and settlements.
        </div>
        <button
          onClick={() => setIsResetConfirmOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/30 border border-rose-800/40 hover:bg-rose-900/40 text-rose-300 font-semibold transition-colors shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5 text-rose-400" />
          <span>Reset All Demo Data to Seed</span>
        </button>
      </div>

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h3 className="text-lg font-bold text-white">Reset Database to Default Seed?</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              This will reset all courses, combos, faculties, orders, support tickets, settlements, and settings back to default Phase 7 seed state.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  DataService.resetToDemoSeed();
                  setIsResetConfirmOpen(false);
                  loadDashboardData();
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-900/40"
              >
                Yes, Reset All Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
