import React, { useState, useEffect } from 'react';
import { 
  RotateCcw, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Download, 
  Filter, 
  Eye, 
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  DollarSign,
  User,
  Phone,
  Mail,
  FileText
} from 'lucide-react';
import { RefundRequest, DetailedRefundStatus, PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

interface AdminRefundsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  selectedRefundId?: string;
}

export const AdminRefundsPage: React.FC<AdminRefundsPageProps> = ({ onNavigate, selectedRefundId }) => {
  const { user } = useAuth();
  const [refunds, setRefunds] = useState<RefundRequest[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | DetailedRefundStatus>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRefund, setSelectedRefund] = useState<RefundRequest | null>(null);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState<DetailedRefundStatus>('COMPLETED');
  const [adminNotes, setAdminNotes] = useState('');
  const [refundReference, setRefundReference] = useState('');
  const [rejectedReason, setRejectedReason] = useState('');

  const loadRefunds = () => {
    const list = DataService.getRefundRequests();
    setRefunds(list);
    if (selectedRefundId) {
      const found = list.find(r => r.id === selectedRefundId || r.orderId === selectedRefundId);
      if (found) setSelectedRefund(found);
    }
  };

  useEffect(() => {
    loadRefunds();
    const unsub = DataService.subscribeToData(loadRefunds);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [selectedRefundId]);

  const handleOpenActionModal = (refund: RefundRequest, status: DetailedRefundStatus) => {
    setSelectedRefund(refund);
    setTargetStatus(status);
    setAdminNotes(refund.adminNotes || '');
    setRefundReference(refund.refundReference || `REF_TXN_${Date.now().toString().slice(-6)}`);
    setRejectedReason(refund.rejectedReason || '');
    setActionModalOpen(true);
  };

  const handleConfirmAction = () => {
    if (!selectedRefund) return;
    DataService.updateRefundStatus(
      selectedRefund.id,
      targetStatus,
      adminNotes,
      targetStatus === 'REJECTED' ? rejectedReason : undefined,
      targetStatus === 'COMPLETED' ? refundReference : undefined
    );
    setActionModalOpen(false);
    loadRefunds();
    const updated = DataService.getRefundRequestById(selectedRefund.id);
    setSelectedRefund(updated || null);
  };

  const handleExportCsv = () => {
    const csv = DataService.exportRefundsToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `refunds-report-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRefunds = refunds.filter(r => {
    if (statusFilter !== 'ALL' && r.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.id.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.studentName.toLowerCase().includes(q) ||
        r.studentEmail.toLowerCase().includes(q) ||
        (r.bankDetailsOrUpi && r.bankDetailsOrUpi.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const pendingCount = refunds.filter(r => r.status === 'REQUESTED' || r.status === 'PROCESSING').length;
  const completedCount = refunds.filter(r => r.status === 'COMPLETED').length;
  const totalRefundedAmount = refunds
    .filter(r => r.status === 'COMPLETED')
    .reduce((sum, r) => sum + r.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header with Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Refunds & Cancellation Management</h2>
          <p className="text-xs text-slate-400">Track cancellation claims, verify bank/UPI payout details, and record transaction receipts.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export Refunds CSV</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-rose-950/30 border border-rose-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-rose-300 font-medium">Pending Requests</p>
            <p className="text-2xl font-black text-rose-200">{pendingCount}</p>
          </div>
          <Clock className="w-8 h-8 text-rose-400/60" />
        </div>

        <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-300 font-medium">Completed Refunds</p>
            <p className="text-2xl font-black text-emerald-200">{completedCount}</p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-400/60" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Amount Refunded</p>
            <p className="text-2xl font-black text-white">₹{totalRefundedAmount.toLocaleString('en-IN')}</p>
          </div>
          <DollarSign className="w-8 h-8 text-slate-500" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-lg border border-slate-800 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
              statusFilter === 'ALL' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({refunds.length})
          </button>
          <button
            onClick={() => setStatusFilter('REQUESTED')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
              statusFilter === 'REQUESTED' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Requested
          </button>
          <button
            onClick={() => setStatusFilter('PROCESSING')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
              statusFilter === 'PROCESSING' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Processing
          </button>
          <button
            onClick={() => setStatusFilter('COMPLETED')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
              statusFilter === 'COMPLETED' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Completed
          </button>
          <button
            onClick={() => setStatusFilter('REJECTED')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap ${
              statusFilter === 'REJECTED' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Rejected
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Order, Student, or UPI..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Refunds Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Refund ID & Order</th>
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Refund Amount</th>
                <th className="p-3.5">Reason & Payout Details</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredRefunds.map(refund => {
                const isRequested = refund.status === 'REQUESTED';
                const isProcessing = refund.status === 'PROCESSING';
                const isCompleted = refund.status === 'COMPLETED';

                return (
                  <tr key={refund.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="p-3.5 font-mono">
                      <p className="font-bold text-white">{refund.id}</p>
                      <button 
                        onClick={() => onNavigate(PageView.ADMIN_ORDERS, { selectedOrderId: refund.orderId })}
                        className="text-[11px] text-indigo-400 hover:underline flex items-center gap-1"
                      >
                        <span>{refund.orderId}</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>

                    <td className="p-3.5">
                      <p className="font-semibold text-white">{refund.studentName}</p>
                      <p className="text-[11px] text-slate-400">{refund.studentEmail}</p>
                    </td>

                    <td className="p-3.5">
                      <span className="font-bold text-white text-sm">₹{refund.amount?.toLocaleString('en-IN')}</span>
                      <p className="text-[10px] text-slate-500">{new Date(refund.requestedAt).toLocaleDateString('en-IN')}</p>
                    </td>

                    <td className="p-3.5 max-w-xs">
                      <p className="font-medium text-slate-200 line-clamp-1">{refund.reason}</p>
                      {refund.bankDetailsOrUpi && (
                        <p className="text-[11px] text-indigo-300 font-mono">Payout: {refund.bankDetailsOrUpi}</p>
                      )}
                    </td>

                    <td className="p-3.5">
                      {isRequested ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          REQUESTED
                        </span>
                      ) : isProcessing ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          PROCESSING
                        </span>
                      ) : isCompleted ? (
                        <div className="space-y-0.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            COMPLETED
                          </span>
                          {refund.refundReference && (
                            <p className="text-[10px] font-mono text-slate-400">{refund.refundReference}</p>
                          )}
                        </div>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-400">
                          {refund.status}
                        </span>
                      )}
                    </td>

                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {(isRequested || isProcessing) && (
                          <>
                            <button
                              onClick={() => handleOpenActionModal(refund, 'COMPLETED')}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-sm transition-all"
                            >
                              Settle & Refund
                            </button>
                            <button
                              onClick={() => handleOpenActionModal(refund, 'REJECTED')}
                              className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 font-semibold text-xs rounded-lg transition-all"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedRefund(refund)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredRefunds.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-500 text-xs">
                    No refund records match the active filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Details Modal */}
      {selectedRefund && !actionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <RotateCcw className="w-5 h-5 text-rose-400" />
                <h3 className="font-bold text-base text-white">Refund Request #{selectedRefund.id}</h3>
              </div>
              <button onClick={() => setSelectedRefund(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <p className="text-slate-500">Order Reference</p>
                  <p className="font-bold text-indigo-300">{selectedRefund.orderId}</p>
                </div>
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
                  <p className="text-slate-500">Claimed Amount</p>
                  <p className="font-bold text-white text-base">₹{selectedRefund.amount?.toLocaleString('en-IN')}</p>
                </div>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <p className="text-slate-500">Student & Contact</p>
                <p className="font-bold text-white">{selectedRefund.studentName}</p>
                <p className="text-slate-400">{selectedRefund.studentEmail} • {selectedRefund.studentPhone || 'No phone'}</p>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <p className="text-slate-500">Reason for Refund</p>
                <p className="text-slate-200 leading-relaxed">{selectedRefund.reason}</p>
              </div>

              <div className="p-3 bg-indigo-950/40 rounded-xl border border-indigo-800/40 space-y-1">
                <p className="text-indigo-300 font-bold">Payout Destination (UPI / Bank Account)</p>
                <p className="font-mono text-white text-xs">{selectedRefund.bankDetailsOrUpi || 'Not specified (Default original method)'}</p>
              </div>

              {selectedRefund.adminNotes && (
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                  <p className="text-slate-500">Admin Internal Notes</p>
                  <p className="text-slate-300">{selectedRefund.adminNotes}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-4">
              <button
                onClick={() => setSelectedRefund(null)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Action Processing Modal */}
      {actionModalOpen && selectedRefund && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2">
              {targetStatus === 'COMPLETED' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <XCircle className="w-5 h-5 text-rose-400" />
              )}
              <h3 className="font-bold text-base text-white">
                {targetStatus === 'COMPLETED' ? 'Process & Settle Refund' : 'Reject Refund Claim'}
              </h3>
            </div>

            <p className="text-xs text-slate-300">
              Order #{selectedRefund.orderId} • Claim Amount: <strong className="text-white">₹{selectedRefund.amount?.toLocaleString('en-IN')}</strong>
            </p>

            {targetStatus === 'COMPLETED' ? (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-400">Refund Payout Reference ID (UTR / Gateway ID)</label>
                  <input
                    type="text"
                    value={refundReference}
                    onChange={(e) => setRefundReference(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-emerald-500 font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-400">Admin Internal Notes</label>
                  <textarea
                    rows={2}
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="e.g. Refund sent via Razorpay payout / IMPS..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-emerald-500"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-400">Rejection Reason</label>
                  <textarea
                    rows={3}
                    value={rejectedReason}
                    onChange={(e) => setRejectedReason(e.target.value)}
                    placeholder="e.g. Course serial key was already activated and viewed >10 hours..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-hidden focus:border-rose-500"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setActionModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                className={`px-4 py-1.5 text-white text-xs font-bold rounded-xl shadow-lg ${
                  targetStatus === 'COMPLETED' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/40' : 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/40'
                }`}
              >
                Confirm {targetStatus === 'COMPLETED' ? 'Settlement' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
