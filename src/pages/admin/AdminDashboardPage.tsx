import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Layers, 
  Users, 
  Truck, 
  Building2, 
  DollarSign, 
  Sparkles, 
  ArrowRight,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Network,
  SlidersHorizontal,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';
import { PageView } from '../../types';
import { DataService } from '../../services/dataService';

interface AdminDashboardPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({ onNavigate }) => {
  const courses = DataService.getCourses();
  const combos = DataService.getCombos();
  const faculties = DataService.getFaculties();
  const providers = DataService.getProviders();
  const orders = DataService.getOrders();

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPartnerPrice, 0);
  const totalSavingsDelivered = orders.reduce((sum, o) => sum + o.totalSavings, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 relative shadow-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center space-x-2">
            <span className="bg-amber-400/20 text-amber-300 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-amber-400/30">
              Admin Suite • Authorized Hub Management
            </span>
            <span className="text-xs text-slate-400">Phase 1 Data Store</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Marketplace Control Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            Manage CA course catalogues, multi-faculty combos, educator profiles, authorized partner agreements, and student orders.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => onNavigate('admin-courses')}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
          >
            + Add New Course
          </button>
          <button
            onClick={() => onNavigate('admin-combos')}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
          >
            + Add Combo Pack
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-indigo-600">
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">
              Active Batches
            </span>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-slate-900 block">{courses.length}</span>
          <button
            onClick={() => onNavigate('admin-courses')}
            className="text-[11px] font-bold text-indigo-600 hover:underline flex items-center pt-1"
          >
            <span>Manage Courses</span>
            <ArrowRight className="w-3 h-3 ml-1" />
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-purple-600">
            <Layers className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-purple-50 text-purple-700 px-2 py-0.5 rounded">
              Combos
            </span>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-slate-900 block">{combos.length}</span>
          <button
            onClick={() => onNavigate('admin-combos')}
            className="text-[11px] font-bold text-purple-600 hover:underline flex items-center pt-1"
          >
            <span>Manage Combos</span>
            <ArrowRight className="w-3 h-3 ml-1" />
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-amber-600">
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-amber-50 text-amber-700 px-2 py-0.5 rounded">
              Faculties
            </span>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-slate-900 block">{faculties.length}</span>
          <button
            onClick={() => onNavigate('admin-faculties')}
            className="text-[11px] font-bold text-amber-600 hover:underline flex items-center pt-1"
          >
            <span>Manage Faculties</span>
            <ArrowRight className="w-3 h-3 ml-1" />
          </button>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-emerald-600">
            <Truck className="w-5 h-5" />
            <span className="text-[10px] font-bold uppercase bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">
              Total Orders
            </span>
          </div>
          <span className="text-2xl sm:text-3xl font-black text-slate-900 block">{orders.length}</span>
          <button
            onClick={() => onNavigate('admin-orders')}
            className="text-[11px] font-bold text-emerald-600 hover:underline flex items-center pt-1"
          >
            <span>Manage Orders</span>
            <ArrowRight className="w-3 h-3 ml-1" />
          </button>
        </div>
      </div>

      {/* Financial & Partner Volume Banner */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
            Gross Marketplace Volume (Partner Prices)
          </span>
          <span className="text-2xl sm:text-3xl font-black text-slate-900">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-slate-500">Across {orders.length} student lecture bookings</p>
        </div>

        <div className="space-y-1">
          <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider block flex items-center">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            Student Savings Delivered
          </span>
          <span className="text-2xl sm:text-3xl font-black text-emerald-600">
            ₹{totalSavingsDelivered.toLocaleString('en-IN')}
          </span>
          <p className="text-[11px] text-slate-500">Compared to standard retail MRP</p>
        </div>

        <div className="space-y-1">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider block">
            Authorized Partner Academies
          </span>
          <span className="text-2xl sm:text-3xl font-black text-slate-900">
            {providers.length} Institutes
          </span>
          <button
            onClick={() => onNavigate('admin-providers')}
            className="text-[11px] font-bold text-indigo-600 hover:underline block pt-0.5"
          >
            Manage Partner Providers →
          </button>
        </div>
      </div>

      {/* Quick Access Admin Sections Cards */}
      <div className="space-y-4">
        <h2 className="text-lg font-black text-slate-900">Admin Modules (Pages 13-18)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <button
            onClick={() => onNavigate('admin-courses')}
            className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 text-sm">14. Manage Courses</h3>
                <span className="text-xs text-slate-500">{courses.length} Courses Catalogued</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Add new subjects, set MRP vs Partner Prices, configure modes (Google Drive/Mobile App), attempts, and validity.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-combos')}
            className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-purple-400 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-purple-600 text-sm">15. Manage Combos</h3>
                <span className="text-xs text-slate-500">{combos.length} Combo Packages</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Create multi-subject group packages, bundled discounts, faculty panels, and combined price points.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-faculties')}
            className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-amber-400 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-amber-600 text-sm">16. Manage Faculties</h3>
                <span className="text-xs text-slate-500">{faculties.length} Faculty Mentors</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Update educator profiles, certifications, photos, specializations, and affiliated academy listings.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-providers')}
            className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-sky-400 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-sky-600 text-sm">17. Manage Providers</h3>
                <span className="text-xs text-slate-500">{providers.length} Partner Academies</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Configure authorized educational institutes, contact coordinators, partner margins, and terms.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-integrations')}
            className="bg-white p-5 rounded-2xl border border-indigo-200 hover:border-indigo-500 hover:shadow-md transition-all text-left group cursor-pointer bg-gradient-to-br from-white to-indigo-50/40"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                <Network className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-indigo-600 text-sm">Provider Data Engine</h3>
                <span className="text-xs text-indigo-600 font-semibold">{DataService.getProviderConfigs().length} Connected Feeds</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Automated multi-provider synchronization engine with API, JSON, CSV, XML, and scraper connectors, field mappings, and scheduler.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-change-review')}
            className="bg-white p-5 rounded-2xl border border-amber-200 hover:border-amber-500 hover:shadow-md transition-all text-left group cursor-pointer bg-gradient-to-br from-white to-amber-50/40"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold shadow-sm">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-amber-600 text-sm">Change Review Queue</h3>
                <span className="text-xs text-amber-700 font-semibold">
                  {DataService.getPriceHistory().filter(p => p.status === 'PENDING_APPROVAL').length + DataService.getStagingProducts().filter(s => s.status === 'PENDING_APPROVAL').length} Pending Items
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Staging queue for new ingested courses, duplicate checks, confidence scores, and price change approvals.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-safety-alerts')}
            className="bg-white p-5 rounded-2xl border border-rose-200 hover:border-rose-500 hover:shadow-md transition-all text-left group cursor-pointer bg-gradient-to-br from-white to-rose-50/40"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold shadow-sm">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-rose-600 text-sm">Catalogue Safety Alerts</h3>
                <span className="text-xs text-rose-700 font-semibold">
                  {DataService.getAnomalyAlerts().filter(a => !a.acknowledged).length} Active Alerts
                </span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Automated anomaly protections: excessive price drops &gt;30%, sudden mass catalogue disappearances &gt;20%, feed failure circuits.
            </p>
          </button>

          <button
            onClick={() => onNavigate('admin-orders')}
            className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:shadow-md transition-all text-left group cursor-pointer"
          >
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 group-hover:text-emerald-600 text-sm">18. Manage Orders</h3>
                <span className="text-xs text-slate-500">{orders.length} Student Orders</span>
              </div>
            </div>
            <p className="text-xs text-slate-500 line-clamp-2">
              Verify orders, generate/assign software serial keys, update courier AWB tracking numbers, and fulfill packages.
            </p>
          </button>
        </div>
      </div>

      {/* Recent Orders Overview Table */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base text-slate-900">Recent Student Orders</h3>
          <button
            onClick={() => onNavigate('admin-orders')}
            className="text-xs font-bold text-indigo-600 hover:underline"
          >
            View All Orders →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3">Order ID</th>
                <th className="p-3">Student Name</th>
                <th className="p-3">Items</th>
                <th className="p-3">Partner Price</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.slice(0, 5).map(o => (
                <tr key={o.orderId} className="hover:bg-slate-50">
                  <td className="p-3 font-mono font-bold text-indigo-900">#{o.orderId}</td>
                  <td className="p-3 font-semibold text-slate-800">{o.studentInfo.fullName}</td>
                  <td className="p-3 text-slate-600 max-w-xs truncate">{o.items.map(i => i.title).join(', ')}</td>
                  <td className="p-3 font-bold text-slate-900">₹{o.totalPartnerPrice.toLocaleString('en-IN')}</td>
                  <td className="p-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-100 text-amber-800">
                      {o.orderStatus}
                    </span>
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() => onNavigate('admin-orders', { highlightOrderId: o.orderId })}
                      className="text-indigo-600 font-bold hover:underline"
                    >
                      Update / Fulfill
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
