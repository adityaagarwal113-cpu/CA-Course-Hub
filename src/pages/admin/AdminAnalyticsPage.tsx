import React, { useState, useEffect } from 'react';
import { PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  BarChart3, 
  TrendingUp, 
  IndianRupee, 
  ShoppingBag, 
  Users, 
  ArrowLeft, 
  Download,
  Calendar,
  Layers,
  Award,
  BookOpen
} from 'lucide-react';

interface AdminAnalyticsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminAnalyticsPage: React.FC<AdminAnalyticsPageProps> = ({ onNavigate }) => {
  const [analytics, setAnalytics] = useState(DataService.getAnalytics());
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | 'all'>('30d');

  const loadData = () => {
    setAnalytics(DataService.getAnalytics());
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const handleExportCSV = () => {
    const orders = DataService.getOrders();
    const csvHeader = 'orderId,studentName,email,mobile,totalPartnerPrice,totalSavings,status,createdAt\n';
    const csvRows = orders.map(o => 
      `"${o.orderId}","${o.studentName}","${o.studentEmail}","${o.studentMobile || o.checkoutInfo?.mobile || ''}",${o.totalPartnerPrice},${o.totalSavings || 0},"${o.status}","${o.createdAt || ''}"`
    ).join('\n');

    const blob = new Blob([csvHeader + csvRows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ca_marketplace_orders_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="text-xs font-semibold text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Admin Dashboard
          </button>
          <div className="flex items-center gap-3">
            <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <BarChart3 className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Business & Revenue Analytics
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Financial performance, average order value, conversion trends, and top mentor rankings.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-300 rounded-xl text-xs transition flex items-center gap-2 shadow-sm self-start sm:self-auto"
        >
          <Download className="w-4 h-4 text-indigo-600" /> Export Orders Data (CSV)
        </button>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Merchandise Value</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            ₹{analytics.totalRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-emerald-600 font-medium mt-1 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> Verified paid sales
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Completed Orders</span>
            <ShoppingBag className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {analytics.totalOrders}
          </div>
          <div className="text-xs text-slate-500 font-medium mt-1">
            Across {analytics.totalStudents} unique students
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Average Order Value</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            ₹{analytics.averageOrderValue.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-500 font-medium mt-1">
            Per paid transaction
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Savings Given</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-indigo-600">
            ₹{analytics.totalDiscountGiven.toLocaleString('en-IN')}
          </div>
          <div className="text-xs text-slate-500 font-medium mt-1">
            Direct student fee relief
          </div>
        </div>
      </div>

      {/* Analytics Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Top Selling Faculties */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" /> Top Faculty Mentors by Demand
          </h3>
          <div className="space-y-4">
            {analytics.topFaculties.map((f, idx) => (
              <div key={f.facultyName} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <div>
                    <h4 className="font-semibold text-xs text-slate-900">{f.facultyName}</h4>
                    <p className="text-[11px] text-slate-500">{f.courseCount} Active Batches</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-xs text-emerald-700">₹{f.revenue.toLocaleString('en-IN')}</div>
                  <div className="text-[10px] text-slate-400">Total Enrolled Value</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Level Distribution & Order Status Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-600" /> Sales Distribution by Tier
          </h3>
          <div className="space-y-3">
            {Object.entries(analytics.salesByLevel).map(([level, count]) => {
              const countNum = Number(count) || 0;
              const valuesArray = Object.values(analytics.salesByLevel) as number[];
              const total = valuesArray.reduce((a, b) => a + Number(b), 0) || 1;
              const percent = Math.round((countNum / total) * 100);

              return (
                <div key={level} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium text-slate-700">
                    <span>{level}</span>
                    <span>{countNum} Batches ({percent}%)</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <h4 className="font-semibold text-xs text-slate-800 uppercase tracking-wider mb-3">
              Order Fulfillment Breakdown
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {Object.entries(analytics.ordersByStatus).map(([status, count]) => (
                <div key={status} className="p-3 bg-slate-50 rounded-xl text-center border border-slate-100">
                  <div className="text-lg font-bold text-slate-900">{count}</div>
                  <div className="text-[10px] font-semibold text-slate-500 uppercase">{status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
