import React, { useState, useEffect } from 'react';
import { PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  Shield, 
  Search, 
  ArrowLeft, 
  Clock, 
  UserCheck, 
  Database, 
  Filter,
  FileSpreadsheet
} from 'lucide-react';

interface AdminAuditLogsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminAuditLogsPage: React.FC<AdminAuditLogsPageProps> = ({ onNavigate }) => {
  const [logs, setLogs] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('ALL');

  const loadLogs = () => {
    setLogs(DataService.getAuditLogs());
  };

  useEffect(() => {
    loadLogs();
    const unsub = DataService.subscribeToData?.(loadLogs);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const filteredLogs = logs.filter(l => {
    const matchesSearch = 
      (l.actor?.email || '').toLowerCase().includes(search.toLowerCase()) ||
      (l.action || '').toLowerCase().includes(search.toLowerCase()) ||
      (l.resource || '').toLowerCase().includes(search.toLowerCase());
    
    const matchesAction = filterAction === 'ALL' || l.action === filterAction;
    return matchesSearch && matchesAction;
  });

  const actions = Array.from(new Set(logs.map(l => l.action)));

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
            <span className="p-2.5 bg-slate-900 text-white rounded-xl shadow-sm">
              <Shield className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                System Security & Audit Trail
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Tamper-evident logs of administrative actions, order approvals, pricing adjustments, and coupon creations.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by admin email, action or resource..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterAction}
            onChange={e => setFilterAction(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-slate-900"
          >
            <option value="ALL">All Actions ({logs.length})</option>
            {actions.map(a => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-700 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Admin / Actor</th>
                <th className="p-3.5">Action Executed</th>
                <th className="p-3.5">Target Resource</th>
                <th className="p-3.5">Metadata Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLogs.map(l => (
                <tr key={l.logId} className="hover:bg-slate-50">
                  <td className="p-3.5 text-slate-500 whitespace-nowrap">
                    <div className="flex items-center gap-1.5 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {new Date(l.timestamp).toLocaleString('en-IN')}
                    </div>
                  </td>
                  <td className="p-3.5 font-medium text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span>{l.actor?.email || 'Admin System'}</span>
                    </div>
                  </td>
                  <td className="p-3.5">
                    <span className="px-2.5 py-1 bg-slate-100 text-slate-800 font-mono font-bold text-[11px] rounded-md border border-slate-200">
                      {l.action}
                    </span>
                  </td>
                  <td className="p-3.5 font-medium text-slate-700">
                    {l.resource} ({l.resourceId})
                  </td>
                  <td className="p-3.5 max-w-xs truncate text-slate-500 font-mono text-[11px]">
                    {JSON.stringify(l.details || {})}
                  </td>
                </tr>
              ))}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No audit logs matching current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
