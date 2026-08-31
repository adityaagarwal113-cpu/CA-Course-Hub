import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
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
  Building2,
  Calendar,
  User,
  Phone,
  Mail,
  Copy,
  Check
} from 'lucide-react';
import { Order, PageView } from '../../types';
import { DataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';

interface AdminPaymentsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AdminPaymentsPage: React.FC<AdminPaymentsPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING_VERIFICATION' | 'PAID' | 'FAILED'>('PENDING_VERIFICATION');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [rejectReasonModalOpen, setRejectReasonModalOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [copiedUtr, setCopiedUtr] = useState<string | null>(null);

  const loadOrders = () => {
    const all = DataService.getOrders();
    setOrders(all);
  };

  useEffect(() => {
    loadOrders();
    const unsub = DataService.subscribeToData(loadOrders);
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const handleCopyUtr = (utr: string) => {
    navigator.clipboard.writeText(utr);
    setCopiedUtr(utr);
    setTimeout(() => setCopiedUtr(null), 2000);
  };

  const handleVerifyPayment = (orderId: string) => {
    const verifiedBy = user?.displayName || 'Aditya (Admin)';
    DataService.verifyOrderPayment(orderId, verifiedBy);
    loadOrders();
    if (selectedOrder?.orderId === orderId) {
      const updated = DataService.getOrderById(orderId);
      setSelectedOrder(updated || null);
    }
  };

  const handleOpenRejectModal = (order: Order) => {
    setSelectedOrder(order);
    setRejectReason('');
    setRejectReasonModalOpen(true);
  };

  const handleConfirmReject = () => {
    if (!selectedOrder) return;
    const rejectedBy = user?.displayName || 'Aditya (Admin)';
    DataService.rejectOrderPayment(selectedOrder.orderId, rejectReason || 'Invalid UTR reference code or payment mismatch', rejectedBy);
    setRejectReasonModalOpen(false);
    loadOrders();
    const updated = DataService.getOrderById(selectedOrder.orderId);
    setSelectedOrder(updated || null);
  };

  const handleExportCsv = () => {
    const csv = DataService.exportPaymentsToCSV();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `payments-report-${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered orders
  const filteredOrders = orders.filter(o => {
    // Status filter
    const isPending = o.status === 'PAYMENT_SUBMITTED' || (o.utrNumber && !o.paymentVerifiedAt && o.payment?.paymentStatus !== 'PAID');
    const isPaid = o.payment?.paymentStatus === 'PAID' || o.paymentVerifiedAt;
    const isFailed = o.payment?.paymentStatus === 'FAILED';

    if (statusFilter === 'PENDING_VERIFICATION' && !isPending) return false;
    if (statusFilter === 'PAID' && !isPaid) return false;
    if (statusFilter === 'FAILED' && !isFailed) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.orderId.toLowerCase().includes(q) ||
        o.studentName.toLowerCase().includes(q) ||
        o.studentEmail.toLowerCase().includes(q) ||
        (o.studentMobile && o.studentMobile.includes(q)) ||
        (o.utrNumber && o.utrNumber.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const pendingCount = orders.filter(o => o.status === 'PAYMENT_SUBMITTED' || (o.utrNumber && !o.paymentVerifiedAt && o.payment?.paymentStatus !== 'PAID')).length;
  const verifiedCount = orders.filter(o => o.payment?.paymentStatus === 'PAID' || o.paymentVerifiedAt).length;

  return (
    <div className="space-y-6">
      {/* Header with Stats & Export */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Payment & UTR Verification Desk</h2>
          <p className="text-xs text-slate-400">Validate manual UPI UTR references, match banking receipts, and unlock order fulfillment.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export Payments CSV</span>
          </button>
        </div>
      </div>

      {/* Metric Quick Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-amber-950/30 border border-amber-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-amber-300 font-medium">Pending Verification</p>
            <p className="text-2xl font-black text-amber-200">{pendingCount}</p>
          </div>
          <Clock className="w-8 h-8 text-amber-400/60" />
        </div>

        <div className="bg-emerald-950/30 border border-emerald-800/40 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-300 font-medium">Verified Payments</p>
            <p className="text-2xl font-black text-emerald-200">{verifiedCount}</p>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-400/60" />
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Total Orders Logged</p>
            <p className="text-2xl font-black text-white">{orders.length}</p>
          </div>
          <CreditCard className="w-8 h-8 text-slate-500" />
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 rounded-lg border border-slate-800 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setStatusFilter('PENDING_VERIFICATION')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              statusFilter === 'PENDING_VERIFICATION' ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pending Queue ({pendingCount})
          </button>
          <button
            onClick={() => setStatusFilter('PAID')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              statusFilter === 'PAID' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Verified ({verifiedCount})
          </button>
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
              statusFilter === 'ALL' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            All Payments ({orders.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search Order, Student, or UTR..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3.5">Order ID & Date</th>
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Payable Amount</th>
                <th className="p-3.5">Gateway & Method</th>
                <th className="p-3.5">UTR / Reference</th>
                <th className="p-3.5">Payment Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredOrders.map(order => {
                const isPending = order.status === 'PAYMENT_SUBMITTED' || (order.utrNumber && !order.paymentVerifiedAt && order.payment?.paymentStatus !== 'PAID');
                const isPaid = order.payment?.paymentStatus === 'PAID' || order.paymentVerifiedAt;

                return (
                  <tr key={order.orderId} className="hover:bg-slate-800/40 transition-colors">
                    {/* Order ID */}
                    <td className="p-3.5 font-mono">
                      <p className="font-bold text-white">{order.orderId}</p>
                      <p className="text-[11px] text-slate-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                    </td>

                    {/* Student */}
                    <td className="p-3.5">
                      <p className="font-semibold text-white">{order.studentName}</p>
                      <p className="text-[11px] text-slate-400">{order.studentEmail}</p>
                      {order.studentMobile && <p className="text-[10px] text-slate-500">{order.studentMobile}</p>}
                    </td>

                    {/* Amount */}
                    <td className="p-3.5">
                      <span className="font-bold text-white text-sm">₹{(order.finalPayableAmount || order.totalPartnerPrice)?.toLocaleString('en-IN')}</span>
                      {order.couponDiscount && order.couponDiscount > 0 ? (
                        <p className="text-[10px] text-emerald-400">Saved ₹{order.couponDiscount} coupon</p>
                      ) : null}
                    </td>

                    {/* Gateway */}
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-medium text-[11px]">
                        {order.payment?.paymentGateway || 'UPI QR / IMPS'}
                      </span>
                    </td>

                    {/* UTR */}
                    <td className="p-3.5 font-mono">
                      {order.utrNumber ? (
                        <div className="flex items-center gap-1.5">
                          <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-700 text-indigo-300 font-bold text-xs">
                            {order.utrNumber}
                          </span>
                          <button
                            onClick={() => handleCopyUtr(order.utrNumber!)}
                            className="p-1 text-slate-400 hover:text-white"
                            title="Copy UTR"
                          >
                            {copiedUtr === order.utrNumber ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">No UTR submitted</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="p-3.5">
                      {isPending ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 w-max">
                          <Clock className="w-3 h-3 animate-spin" />
                          <span>Pending Approval</span>
                        </span>
                      ) : isPaid ? (
                        <div className="space-y-0.5">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verified</span>
                          </span>
                          {order.paymentVerifiedBy && (
                            <p className="text-[10px] text-slate-500">by {order.paymentVerifiedBy}</p>
                          )}
                        </div>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {order.payment?.paymentStatus || 'UNPAID'}
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {isPending && (
                          <>
                            <button
                              onClick={() => handleVerifyPayment(order.orderId)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg shadow-sm transition-all flex items-center gap-1"
                              title="Verify UTR and Confirm Order"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Verify</span>
                            </button>
                            <button
                              onClick={() => handleOpenRejectModal(order)}
                              className="px-2.5 py-1 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 font-semibold text-xs rounded-lg transition-all"
                              title="Reject UTR"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
                          title="View Payment Audit Record"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                    No payment records match the active filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl overflow-y-auto max-h-[90vh] custom-scrollbar">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-base text-white">Payment Audit: {selectedOrder.orderId}</h3>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-slate-500 font-medium">Student</p>
                <p className="font-bold text-white">{selectedOrder.studentName}</p>
                <p className="text-slate-400">{selectedOrder.studentEmail}</p>
                <p className="text-slate-400">{selectedOrder.studentMobile}</p>
              </div>

              <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-800 space-y-1">
                <p className="text-slate-500 font-medium">Amount & Savings</p>
                <p className="font-bold text-white text-base">₹{(selectedOrder.finalPayableAmount || selectedOrder.totalPartnerPrice)?.toLocaleString('en-IN')}</p>
                <p className="text-slate-400">Total MRP: ₹{selectedOrder.totalMrp?.toLocaleString('en-IN')}</p>
                <p className="text-emerald-400">Discounts: ₹{selectedOrder.totalSavings?.toLocaleString('en-IN')}</p>
              </div>
            </div>

            {/* UTR Details */}
            <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-800/40 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-indigo-300 font-bold">Banking UTR Reference Code</span>
                <span className="text-xs font-mono bg-indigo-900/80 px-2 py-0.5 rounded text-white font-bold">
                  {selectedOrder.utrNumber || 'No UTR Submitted'}
                </span>
              </div>
              <p className="text-slate-400 text-[11px]">
                Verify that this 12-digit transaction ID appears in the destination business bank / UPI receiver account.
              </p>
            </div>

            {/* Order Items */}
            <div className="space-y-2 text-xs">
              <p className="font-bold text-slate-300">Purchased Courses ({selectedOrder.items.length})</p>
              <div className="space-y-1.5">
                {selectedOrder.items.map(item => (
                  <div key={item.itemId} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-white">{item.title}</p>
                      <p className="text-[11px] text-slate-400">{item.facultyName} • {item.mode}</p>
                    </div>
                    <span className="font-bold text-slate-200">₹{item.partnerPrice?.toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <button
                onClick={() => {
                  setSelectedOrder(null);
                  onNavigate(PageView.ADMIN_ORDERS, { selectedOrderId: selectedOrder.orderId });
                }}
                className="text-indigo-400 hover:underline text-xs font-semibold flex items-center gap-1"
              >
                <span>View Full Order Details</span>
                <ExternalLink className="w-3 h-3" />
              </button>

              <div className="flex items-center gap-2">
                {selectedOrder.status === 'PAYMENT_SUBMITTED' || (selectedOrder.utrNumber && !selectedOrder.paymentVerifiedAt) ? (
                  <>
                    <button
                      onClick={() => handleOpenRejectModal(selectedOrder)}
                      className="px-3 py-1.5 bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-semibold rounded-xl"
                    >
                      Reject UTR
                    </button>
                    <button
                      onClick={() => handleVerifyPayment(selectedOrder.orderId)}
                      className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-900/30"
                    >
                      Approve & Confirm
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectReasonModalOpen && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-400">
              <XCircle className="w-5 h-5" />
              <h3 className="font-bold text-base text-white">Reject UTR Payment</h3>
            </div>
            <p className="text-xs text-slate-300">
              Provide a clear reason for rejecting order #{selectedOrder.orderId}. The student will be notified and asked to resubmit a valid UTR.
            </p>
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-slate-400">Rejection Reason</label>
              <textarea
                rows={3}
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. UTR not found in bank ledger, amount mismatch, or illegible receipt..."
                className="w-full p-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder:text-slate-500 focus:outline-hidden focus:border-rose-500"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectReasonModalOpen(false)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-900/40"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
