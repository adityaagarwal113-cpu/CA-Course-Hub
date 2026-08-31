import React, { useState } from 'react';
import { 
  BarChart3, 
  Search, 
  Eye, 
  Layers, 
  ShoppingCart, 
  MessageSquare, 
  TrendingUp, 
  Clock, 
  Sparkles,
  ArrowUpRight,
  Filter
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { AnalyticsEvent, PageView } from '../../types';

interface AdminAnalyticsDashboardProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminAnalyticsDashboard: React.FC<AdminAnalyticsDashboardProps> = ({ onNavigate }) => {
  const [events, setEvents] = useState<AnalyticsEvent[]>(() => DataService.getAnalyticsEvents());
  const [filterType, setFilterType] = useState<string>('ALL');

  const eventCounts = {
    SEARCH: events.filter(e => e.eventType === 'SEARCH').length,
    VIEW_COURSE: events.filter(e => e.eventType === 'VIEW_COURSE').length,
    COMPARE_ADD: events.filter(e => e.eventType === 'COMPARE_ADD').length,
    CHECKOUT_START: events.filter(e => e.eventType === 'CHECKOUT_START').length,
    WHATSAPP_CLICK: events.filter(e => e.eventType === 'WHATSAPP_CLICK').length,
  };

  const getEventIcon = (type: string) => {
    switch (type) {
      case 'SEARCH': return <Search className="w-3.5 h-3.5 text-blue-600" />;
      case 'VIEW_COURSE': return <Eye className="w-3.5 h-3.5 text-emerald-600" />;
      case 'COMPARE_ADD': return <Layers className="w-3.5 h-3.5 text-indigo-600" />;
      case 'CHECKOUT_START': return <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />;
      case 'WHATSAPP_CLICK': return <MessageSquare className="w-3.5 h-3.5 text-rose-600" />;
      default: return <BarChart3 className="w-3.5 h-3.5 text-slate-600" />;
    }
  };

  const filtered = filterType === 'ALL' ? events : events.filter(e => e.eventType === filterType);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-cyan-100 text-cyan-900 mb-1">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Telemetry & Student Signals</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Marketplace Analytics & User Events
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time feed of student search queries, course views, compare activity, and checkout starts.
          </p>
        </div>

        <button
          onClick={() => { DataService.logAnalyticsEvent('SEARCH', { test: true }); setEvents(DataService.getAnalyticsEvents()); }}
          className="px-3 py-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition"
        >
          Refresh Feed
        </button>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1 text-slate-500 text-xs font-bold">
            <span>Searches</span>
            <Search className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{eventCounts.SEARCH}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1 text-slate-500 text-xs font-bold">
            <span>Course Views</span>
            <Eye className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{eventCounts.VIEW_COURSE}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1 text-slate-500 text-xs font-bold">
            <span>Compares</span>
            <Layers className="w-3.5 h-3.5 text-indigo-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{eventCounts.COMPARE_ADD}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1 text-slate-500 text-xs font-bold">
            <span>Checkouts</span>
            <ShoppingCart className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{eventCounts.CHECKOUT_START}</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between mb-1 text-slate-500 text-xs font-bold">
            <span>WhatsApp Leads</span>
            <MessageSquare className="w-3.5 h-3.5 text-rose-600" />
          </div>
          <div className="text-xl font-extrabold text-slate-900">{eventCounts.WHATSAPP_CLICK}</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {['ALL', 'SEARCH', 'VIEW_COURSE', 'COMPARE_ADD', 'CHECKOUT_START', 'WHATSAPP_CLICK'].map((t) => (
          <button
            key={t}
            onClick={() => setFilterType(t)}
            className={`px-3 py-1 text-xs rounded-lg font-semibold transition ${
              filterType === t
                ? 'bg-slate-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Event Feed Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 flex items-center justify-between">
          <span>Live Signal Stream</span>
          <span>{filtered.length} Events recorded</span>
        </div>

        <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
          {filtered.map((evt) => (
            <div key={evt.id} className="p-3.5 text-xs flex items-center justify-between hover:bg-slate-50">
              <div className="flex items-center gap-3">
                <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center">
                  {getEventIcon(evt.eventType)}
                </div>
                <div>
                  <div className="font-bold text-slate-900">{evt.eventType}</div>
                  <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                    {evt.metadata ? JSON.stringify(evt.metadata) : 'No extra payload'}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-400">
                {new Date(evt.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
