import React, { useState, useEffect } from 'react';
import { 
  Truck, 
  Search, 
  Edit3, 
  X, 
  CheckCircle2, 
  ArrowLeft,
  Key, 
  User, 
  MapPin, 
  Clock,
  PackageCheck,
  Download,
  Filter,
  Eye,
  AlertCircle,
  RefreshCw,
  Send,
  Building2,
  Check,
  FileText,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { PageView, Order, OrderStatus, OrderTimelineEntry } from '../../types';
import { DataService } from '../../services/dataService';

interface ManageOrdersPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  highlightOrderId?: string;
}

export const ManageOrdersPage: React.FC<ManageOrdersPageProps> = ({
  onNavigate,
  highlightOrderId,
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState(highlightOrderId || '');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [filterProvider, setFilterProvider] = useState<string>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewTimelineOrder, setViewTimelineOrder] = useState<Order | null>(null);

  // Edit/Fulfill Form
  const [formStatus, setFormStatus] = useState<OrderStatus>('ORDER_CONFIRMED');
  const [formNotes, setFormNotes] = useState('');
  const [formLicenseKey, setFormLicenseKey] = useState('');
  const [formTracking, setFormTracking] = useState('');
  const [formCourier, setFormCourier] = useState('BlueDart Express');
  const [activeItemIndex, setActiveItemIndex] = useState<number>(0);

  const refreshOrders = () => {
    setOrders(DataService.getOrders());
  };

  useEffect(() => {
    refreshOrders();
  }, []);

  const providers = DataService.getProviders();

  const handleOpenFulfill = (order: Order) => {
    setSelectedOrder(order);
    setFormStatus(order.orderStatus);
    setFormNotes(`Status updated via Admin Control Desk on ${new Date().toLocaleDateString()}`);
    setFormLicenseKey(order.licenseKey || `KEY-${order.orderId.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`);
    setFormTracking(order.trackingNumber || `BLUEDART-${Math.floor(100000000 + Math.random() * 900000000)}`);
    setFormCourier(order.courierPartner || 'BlueDart Express');
    setActiveItemIndex(0);
  };

  const handleSaveFulfillment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;

    DataService.transitionOrderStatus(
      selectedOrder.orderId,
      formStatus,
      {
        message: formNotes || `Admin transitioned order status to ${formStatus}`,
        actorName: 'Admin Portal Desk',
        changedBy: 'admin',
        licenseKey: formLicenseKey,
        trackingNumber: formTracking,
        courierPartner: formCourier,
      }
    );

    // If an item was selected to update serial key / fulfillment
    if (selectedOrder.items[activeItemIndex]) {
      const it = selectedOrder.items[activeItemIndex];
      const isShipped = formStatus === 'COMPLETED' || formStatus === 'Dispatched' || formStatus === 'Delivered';
      const isActivated = formStatus === 'COURSE_ACTIVATED' || formStatus === 'COMPLETED';

      DataService.updateOrderItemFulfillment(
        selectedOrder.orderId,
        it.itemId || it.productId || `item-${activeItemIndex}`,
        {
          fulfillmentStatus: isShipped ? 'COMPLETED' : isActivated ? 'PROCESSING' : 'PENDING',
          activationStatus: isActivated ? 'ACTIVE' : 'PENDING',
          activationReference: formLicenseKey,
          accessUrl: it.accessUrl,
          actorName: 'Admin Portal Desk',
          actorRole: 'admin',
        }
      );
    }

    setSelectedOrder(null);
    refreshOrders();
  };

  const handleExportCSV = () => {
    const csvContent = DataService.exportOrdersToCSV(filteredOrders);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `ca_hub_orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleTriggerRefund = (orderId: string) => {
    const order = orders.find(o => o.orderId === orderId);
    if (!order) return;
    if (window.confirm(`Initiate full refund for Order #${orderId}?`)) {
      DataService.initiateRefund(orderId, order.totalPartnerPrice, 'Refund requested and approved by administrator', 'Admin Desk');
      refreshOrders();
    }
  };

  const filteredOrders = orders.filter(o => {
    if (filterStatus !== 'All' && o.orderStatus !== filterStatus) return false;
    if (filterProvider !== 'All') {
      const hasProvider = o.items.some(i => i.providerId === filterProvider);
      if (!hasProvider) return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchId = o.orderId.toLowerCase().includes(q);
      const matchName = o.studentInfo.fullName.toLowerCase().includes(q);
      const matchEmail = o.studentInfo.email.toLowerCase().includes(q);
      const matchTrack = o.trackingNumber?.toLowerCase().includes(q);
      if (!matchId && !matchName && !matchEmail && !matchTrack) return false;
    }
    return true;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'COURSE_ACTIVATED':
      case 'COMPLETED':
      case 'delivered':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'SENT_TO_PROVIDER':
      case 'COURSE_ACTIVATION_PENDING':
      case 'dispatched':
        return 'bg-blue-50 text-blue-800 border-blue-200';
      case 'ORDER_CONFIRMED':
      case 'PROCESSING':
      case 'verified':
      case 'processing':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'REFUND_INITIATED':
      case 'REFUNDED':
        return 'bg-purple-50 text-purple-800 border-purple-200';
      case 'PAYMENT_FAILED':
      case 'CANCELLED':
      case 'cancelled':
        return 'bg-rose-50 text-rose-800 border-rose-200';
      default:
        return 'bg-zinc-100 text-zinc-700 border-zinc-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <button
            onClick={() => onNavigate('admin-dashboard')}
            className="inline-flex items-center space-x-1 text-xs font-semibold text-zinc-500 hover:text-zinc-950 mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Admin Suite</span>
          </button>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900">
            Order Lifecycle & Multi-Provider Fulfillment
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1">
            Track end-to-end order state transitions, inspect audit timelines, coordinate provider dispatches, and manage serial key allocations.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center space-x-2 px-3.5 py-2 bg-white hover:bg-zinc-50 text-zinc-800 border border-zinc-200 rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4 text-zinc-500" />
            <span>Export Orders CSV</span>
          </button>
          <button
            onClick={refreshOrders}
            className="p-2 bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 rounded-xl shadow-xs cursor-pointer"
            title="Refresh Orders"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by Order ID, Student, or AWB..."
            className="w-full bg-zinc-50 text-zinc-900 pl-10 pr-4 py-2 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-none focus:border-zinc-400"
          />
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-2.5" />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Provider Filter */}
          <div className="flex items-center space-x-1.5 text-xs text-zinc-600">
            <Building2 className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={filterProvider}
              onChange={e => setFilterProvider(e.target.value)}
              className="bg-zinc-50 border border-zinc-200 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-800"
            >
              <option value="All">All Providers</option>
              {providers.map(p => (
                <option key={p.providerId} value={p.providerId}>{p.providerName}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex flex-wrap items-center gap-1">
            {[
              'All', 
              'ORDER_CONFIRMED', 
              'SENT_TO_PROVIDER', 
              'COURSE_ACTIVATED', 
              'COMPLETED',
              'REFUNDED'
            ].map(st => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg transition-all cursor-pointer ${
                  filterStatus === st 
                    ? 'bg-zinc-900 text-white' 
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-zinc-50/80 text-zinc-600 font-semibold border-b border-zinc-200">
              <tr>
                <th className="p-3.5">Order ID & Date</th>
                <th className="p-3.5">Student Details</th>
                <th className="p-3.5">Courses & Provider Routing</th>
                <th className="p-3.5">Amount</th>
                <th className="p-3.5">Lifecycle Status</th>
                <th className="p-3.5">License & Dispatch</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-zinc-400">
                    No orders matching selected criteria.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(o => (
                  <tr key={o.orderId} className="hover:bg-zinc-50/60 transition-colors">
                    <td className="p-3.5 font-medium text-zinc-900">
                      <span className="font-mono text-zinc-950 block font-bold">#{o.orderId}</span>
                      <span className="text-[10px] text-zinc-500 font-normal">
                        {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </td>
                    
                    <td className="p-3.5 text-zinc-800">
                      <span className="font-semibold block">{o.studentInfo.fullName}</span>
                      <span className="text-[11px] text-zinc-500 block">{o.studentInfo.email}</span>
                      <span className="text-[10px] text-zinc-400">{o.studentInfo.mobile} • {o.studentInfo.attempt}</span>
                    </td>

                    <td className="p-3.5 text-zinc-700 max-w-xs">
                      {o.items.map((it, i) => {
                        const prov = providers.find(p => p.providerId === it.providerId);
                        return (
                          <div key={i} className="text-[11px] mb-1 last:mb-0">
                            <span className="font-medium text-zinc-900">{it.title}</span>
                            <div className="flex items-center space-x-1.5 text-[10px] text-zinc-500">
                              <span className="bg-zinc-100 px-1 py-0.2 rounded">{it.mode}</span>
                              <span>•</span>
                              <span className="text-blue-700 font-medium">{prov?.providerName || it.providerId}</span>
                              <span>•</span>
                              <span className={`font-semibold ${it.activationStatus === 'activated' ? 'text-emerald-700' : 'text-amber-700'}`}>
                                {it.activationStatus || 'pending'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </td>

                    <td className="p-3.5 font-bold text-zinc-900 whitespace-nowrap">
                      ₹{o.totalPartnerPrice.toLocaleString('en-IN')}
                    </td>

                    <td className="p-3.5 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(o.orderStatus)}`}
                      >
                        {o.orderStatus.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="p-3.5 text-zinc-600">
                      {o.licenseKey ? (
                        <div className="font-mono text-[10px] text-zinc-900 font-semibold truncate max-w-[140px]" title={o.licenseKey}>
                          Key: {o.licenseKey}
                        </div>
                      ) : (
                        <span className="text-[10px] text-zinc-400 italic">No Key Assigned</span>
                      )}
                      {o.trackingNumber ? (
                        <div className="font-mono text-[10px] text-zinc-600">
                          AWB: {o.trackingNumber}
                        </div>
                      ) : null}
                    </td>

                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end space-x-1.5">
                        <button
                          onClick={() => setViewTimelineOrder(o)}
                          className="p-1.5 hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 rounded-lg transition-colors cursor-pointer"
                          title="View Order Timeline & Audit Log"
                        >
                          <Eye className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleOpenFulfill(o)}
                          className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-medium rounded-lg transition-colors cursor-pointer text-xs"
                        >
                          Transition / Fulfill
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Fulfillment & Lifecycle Transition Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-5">
              <div>
                <h3 className="font-serif text-lg font-bold text-zinc-900">
                  Lifecycle & Fulfillment Update
                </h3>
                <p className="text-xs text-zinc-500">Order #{selectedOrder.orderId} • {selectedOrder.studentInfo.fullName}</p>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFulfillment} className="space-y-4 text-xs">
              {/* Target Lifecycle Status */}
              <div className="space-y-1.5">
                <label className="font-semibold text-zinc-700 block">
                  Transition Order Lifecycle Status
                </label>
                <select
                  value={formStatus}
                  onChange={e => setFormStatus(e.target.value as OrderStatus)}
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 font-semibold"
                >
                  <option value="PAYMENT_PENDING">PAYMENT_PENDING</option>
                  <option value="PAYMENT_SUCCESSFUL">PAYMENT_SUCCESSFUL</option>
                  <option value="ORDER_CONFIRMED">ORDER_CONFIRMED (Ready for Fulfillment)</option>
                  <option value="PROCESSING">PROCESSING (Generating Activation Details)</option>
                  <option value="SENT_TO_PROVIDER">SENT_TO_PROVIDER (Dispatched to Faculty Desk)</option>
                  <option value="COURSE_ACTIVATION_PENDING">COURSE_ACTIVATION_PENDING (Key Generated)</option>
                  <option value="COURSE_ACTIVATED">COURSE_ACTIVATED (LMS Access Live)</option>
                  <option value="COMPLETED">COMPLETED (Fully Delivered & Activated)</option>
                  <option value="REFUND_INITIATED">REFUND_INITIATED</option>
                  <option value="REFUNDED">REFUNDED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
                <p className="text-[11px] text-zinc-500">
                  Note: Transitioning status automatically sends real-time student email alerts & in-app notifications.
                </p>
              </div>

              {/* Status Note / Reason */}
              <div className="space-y-1.5">
                <label className="font-semibold text-zinc-700 block">Audit Log Reason / Milestone Note</label>
                <input
                  type="text"
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="e.g. Serial keys provisioned via VSmart API integration"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200"
                />
              </div>

              {/* Course Item Selector for Multi-Provider Orders */}
              {selectedOrder.items.length > 1 && (
                <div className="space-y-1.5 border-t border-zinc-100 pt-3">
                  <label className="font-semibold text-zinc-700 block">Target Course Item to Update</label>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedOrder.items.map((it, idx) => (
                      <button
                        key={it.itemId || `${selectedOrder.orderId}-item-${idx}`}
                        type="button"
                        onClick={() => setActiveItemIndex(idx)}
                        className={`p-2.5 text-left rounded-xl border transition-all cursor-pointer ${
                          activeItemIndex === idx
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100'
                        }`}
                      >
                        <p className="font-semibold text-[11px] truncate">{it.title}</p>
                        <p className="text-[10px] opacity-80">{it.providerId}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* LMS License Key */}
              <div className="space-y-1.5 border-t border-zinc-100 pt-3">
                <label className="font-semibold text-zinc-900 block flex items-center justify-between">
                  <span className="flex items-center">
                    <Key className="w-3.5 h-3.5 mr-1 text-amber-600" />
                    LMS Software Serial License Key
                  </span>
                  <button
                    type="button"
                    onClick={() => setFormLicenseKey(`KEY-${selectedOrder.orderId.toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`)}
                    className="text-[10px] text-amber-700 font-semibold hover:underline"
                  >
                    Generate Random
                  </button>
                </label>
                <input
                  type="text"
                  value={formLicenseKey}
                  onChange={e => setFormLicenseKey(e.target.value)}
                  placeholder="e.g. KEY-VSMART-CA8891-LIVE"
                  className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 font-mono font-semibold"
                />
              </div>

              {/* Courier Tracking */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold text-zinc-700 block">Courier Partner</label>
                  <input
                    type="text"
                    value={formCourier}
                    onChange={e => setFormCourier(e.target.value)}
                    placeholder="BlueDart Express"
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-zinc-700 block">Courier AWB Tracking Number</label>
                  <input
                    type="text"
                    value={formTracking}
                    onChange={e => setFormTracking(e.target.value)}
                    placeholder="e.g. 78921849102"
                    className="w-full bg-zinc-50 text-zinc-900 p-2.5 rounded-xl border border-zinc-200 font-mono"
                  />
                </div>
              </div>

              {/* Destination Address snapshot */}
              <div className="bg-zinc-50 p-3 rounded-xl border border-zinc-200 text-zinc-600 space-y-1 text-[11px]">
                <span className="font-semibold text-zinc-800 block">Student Shipping Address:</span>
                <p>{selectedOrder.shippingAddress.address}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - {selectedOrder.shippingAddress.pinCode}</p>
                <p>Phone: {selectedOrder.studentInfo.mobile}</p>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                <button
                  type="button"
                  onClick={() => handleTriggerRefund(selectedOrder.orderId)}
                  className="text-rose-600 hover:text-rose-700 font-semibold text-xs flex items-center space-x-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Initiate Refund</span>
                </button>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(null)}
                    className="px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-semibold shadow-xs cursor-pointer"
                  >
                    Apply Status & Dispatches
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Timeline Inspector Modal */}
      {viewTimelineOrder && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-zinc-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3 mb-4">
              <div>
                <h3 className="font-serif text-lg font-bold text-zinc-900">
                  Order Audit Timeline
                </h3>
                <p className="text-xs text-zinc-500">Order #{viewTimelineOrder.orderId}</p>
              </div>
              <button
                onClick={() => setViewTimelineOrder(null)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-200">
                {(viewTimelineOrder.timeline || []).map((entry, idx) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-zinc-900 text-white flex items-center justify-center text-[9px] font-bold ring-4 ring-white">
                      ✓
                    </div>
                    <div>
                      <p className="font-semibold text-zinc-900">{entry.title}</p>
                      <p className="text-[11px] text-zinc-600 mt-0.5">{entry.description}</p>
                      <div className="flex items-center space-x-2 text-[10px] text-zinc-400 mt-1">
                        <span>{new Date(entry.timestamp).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                        {entry.actor && <span>• by {entry.actor}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-zinc-100 flex justify-end">
                <button
                  onClick={() => setViewTimelineOrder(null)}
                  className="px-4 py-2 bg-zinc-900 text-white rounded-xl font-semibold cursor-pointer text-xs"
                >
                  Close Inspector
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
