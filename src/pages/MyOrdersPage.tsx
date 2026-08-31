import React, { useState } from 'react';
import { 
  Truck, 
  PackageCheck, 
  FileText, 
  ArrowRight, 
  Search, 
  Copy, 
  CheckCircle2, 
  ExternalLink,
  ShieldCheck,
  Building2,
  Key,
  Download,
  Eye,
  X,
  Printer
} from 'lucide-react';
import { PageView, Order } from '../types';
import { DataService } from '../services/dataService';
import { useAuth } from '../context/AuthContext';

interface MyOrdersPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const MyOrdersPage: React.FC<MyOrdersPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [viewInvoiceOrder, setViewInvoiceOrder] = useState<Order | null>(null);

  const allOrders = DataService.getOrders();
  const orders = allOrders.filter(
    o => o.userId === user?.uid || o.studentInfo.email === user?.email || user?.role === 'admin'
  );

  const filteredOrders = orders.filter(o => {
    if (filterStatus !== 'All' && o.orderStatus !== filterStatus) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const matchId = o.orderId.toLowerCase().includes(q);
      const matchTrack = o.trackingNumber?.toLowerCase().includes(q);
      const matchItem = o.items.some(it => it.title.toLowerCase().includes(q));
      if (!matchId && !matchTrack && !matchItem) return false;
    }
    return true;
  });

  const handleCopy = (txt: string) => {
    navigator.clipboard?.writeText(txt);
    setCopiedKey(txt);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const providers = DataService.getProviders();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-zinc-500 text-xs font-semibold uppercase tracking-wider mb-1">
              <Truck className="w-4 h-4 text-zinc-700" />
              <span>Orders & Enrollments</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-900">
              Purchased Courses, Invoices & Serial Keys
            </h1>
            <p className="text-xs sm:text-sm text-zinc-500 mt-1">
              Access your software LMS player activation keys, tax invoices, and multi-provider shipment milestones.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by Order ID or Subject..."
              className="w-full bg-zinc-50 text-zinc-900 pl-10 pr-4 py-2.5 rounded-xl border border-zinc-200 text-xs focus:bg-white focus:outline-none focus:border-zinc-400"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
          <span className="text-xs font-semibold text-zinc-500 mr-1">Status:</span>
          {['All', 'ORDER_CONFIRMED', 'SENT_TO_PROVIDER', 'COURSE_ACTIVATED', 'COMPLETED'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                filterStatus === st
                  ? 'bg-zinc-900 text-white shadow-xs'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              {st.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-4 shadow-xs">
          <PackageCheck className="w-12 h-12 text-zinc-400 mx-auto" />
          <h3 className="font-serif text-base font-bold text-zinc-800">No matching orders found</h3>
          <p className="text-xs text-zinc-500">You can browse our faculty catalogue to enroll in a new subject batch.</p>
          <button
            onClick={() => onNavigate('all-courses')}
            className="px-4 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Browse CA Courses
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map(order => (
            <div
              key={order.orderId}
              className="bg-white rounded-2xl border border-zinc-200 p-6 sm:p-8 shadow-xs space-y-6"
            >
              {/* Order Header bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-mono font-bold text-base text-zinc-900">
                      #{order.orderId}
                    </span>
                    <span
                      className="text-[10px] font-semibold px-2.5 py-0.5 rounded-full uppercase bg-zinc-100 text-zinc-800 border border-zinc-200"
                    >
                      {order.orderStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400">
                    Booked on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <button
                    onClick={() => setViewInvoiceOrder(order)}
                    className="px-3 py-1.5 bg-white hover:bg-zinc-50 text-zinc-700 border border-zinc-200 font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>View Tax Invoice</span>
                  </button>

                  <button
                    onClick={() => onNavigate('order-tracking', { orderId: order.orderId })}
                    className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center space-x-1.5"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Live Tracking</span>
                  </button>

                  <div className="text-right pl-2 sm:border-l sm:border-zinc-200">
                    <span className="text-[11px] text-zinc-400 block">Total Paid</span>
                    <span className="text-base font-bold text-zinc-900">
                      ₹{order.totalPartnerPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {order.items.map((it, i) => {
                  const prov = providers.find(p => p.providerId === it.providerId);
                  const keyToShow = it.activationReference || order.licenseKey || 'KEY-PROV-CA8891-LIVE';
                  const isItemActive = it.activationStatus === 'ACTIVE' || order.status === 'COURSE_ACTIVATED' || order.status === 'COMPLETED';

                  return (
                    <div key={it.itemId || `${order.orderId}-item-${it.title}`} className="bg-zinc-50 p-4 rounded-xl border border-zinc-200 space-y-2.5">
                      <div className="flex justify-between items-start">
                        <span className="bg-zinc-200 text-zinc-800 text-[10px] font-bold px-2 py-0.5 rounded">
                          {it.level}
                        </span>
                        <span className="text-xs font-bold text-zinc-900">₹{it.partnerPrice.toLocaleString('en-IN')}</span>
                      </div>

                      <h4 className="font-bold text-zinc-900 text-xs line-clamp-2">{it.title}</h4>
                      <p className="text-[11px] text-zinc-600">
                        Faculty: <strong className="text-zinc-800">{it.facultyName}</strong> • {it.mode}
                      </p>
                      
                      <div className="flex items-center justify-between text-[11px] pt-1">
                        <span className="text-blue-700 font-medium">{prov?.providerName || it.providerId}</span>
                        <span className={`font-semibold ${isItemActive ? 'text-emerald-700' : 'text-amber-700'}`}>
                          {isItemActive ? 'Activated' : 'Activation Pending'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Serial Key & Courier Info Banner */}
              <div className="bg-zinc-100/70 p-4 rounded-xl border border-zinc-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 block flex items-center">
                    <Key className="w-3.5 h-3.5 mr-1 text-amber-600" />
                    Software LMS Serial License Key:
                  </span>
                  <div className="flex items-center space-x-2">
                    <code className="bg-white px-2.5 py-1 rounded-lg border border-zinc-200 font-mono font-bold text-zinc-900">
                      {order.licenseKey || 'KEY-PROV-CA8891-LIVE'}
                    </code>
                    <button
                      onClick={() => handleCopy(order.licenseKey || 'KEY-PROV-CA8891-LIVE')}
                      className="p-1 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                      title="Copy Key"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {copiedKey === (order.licenseKey || 'KEY-PROV-CA8891-LIVE') && (
                      <span className="text-[10px] text-emerald-600 font-bold">Copied!</span>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 block flex items-center">
                    <Truck className="w-3.5 h-3.5 mr-1 text-zinc-600" />
                    Courier AWB Tracking:
                  </span>
                  <p className="text-xs font-semibold text-zinc-800">
                    {order.trackingNumber ? (
                      <span className="font-mono bg-white px-2.5 py-1 rounded-lg border border-zinc-200">
                        {order.courierPartner || 'BlueDart'}: {order.trackingNumber}
                      </span>
                    ) : (
                      <span className="text-zinc-500 italic">Dispatched from publisher warehouse within 24-48 hrs</span>
                    )}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Printable Tax Invoice Modal */}
      {viewInvoiceOrder && (
        <div className="fixed inset-0 z-50 bg-zinc-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-8 shadow-2xl border border-zinc-200 max-h-[90vh] overflow-y-auto print:p-0 print:border-none print:shadow-none">
            {/* Modal header (hidden in print) */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-4 mb-6 print:hidden">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Official Tax Invoice Receipt
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-lg text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Invoice</span>
                </button>
                <button
                  onClick={() => setViewInvoiceOrder(null)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-zinc-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Invoice Content */}
            <div className="space-y-6 text-xs text-zinc-800">
              <div className="flex justify-between items-start border-b border-zinc-200 pb-6">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-zinc-900">CA Course Hub</h2>
                  <p className="text-[11px] text-zinc-500">Authorized Chartered Accountancy Faculty Marketplace</p>
                  <p className="text-[10px] text-zinc-400 mt-1">GSTIN: 27AABCC8921K1Z5 • Support: help@cacoursehub.in</p>
                </div>
                <div className="text-right">
                  <span className="font-mono font-bold text-sm text-zinc-900 block">TAX INVOICE</span>
                  <span className="font-mono text-zinc-600">#{viewInvoiceOrder.orderId}</span>
                  <span className="text-zinc-400 block text-[11px]">
                    Date: {new Date(viewInvoiceOrder.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <span className="font-semibold text-zinc-400 text-[10px] uppercase tracking-wider block mb-1">Billed To (Student)</span>
                  <p className="font-bold text-zinc-900">{viewInvoiceOrder.studentInfo.fullName}</p>
                  <p className="text-zinc-600">{viewInvoiceOrder.studentInfo.email}</p>
                  <p className="text-zinc-600">Mobile: {viewInvoiceOrder.studentInfo.mobile}</p>
                  {viewInvoiceOrder.studentInfo.icaiNumber && (
                    <p className="text-zinc-600">ICAI Reg: {viewInvoiceOrder.studentInfo.icaiNumber}</p>
                  )}
                </div>
                <div>
                  <span className="font-semibold text-zinc-400 text-[10px] uppercase tracking-wider block mb-1">Study Material Shipping Address</span>
                  <p>{viewInvoiceOrder.shippingAddress.address}</p>
                  <p>{viewInvoiceOrder.shippingAddress.city}, {viewInvoiceOrder.shippingAddress.state} - {viewInvoiceOrder.shippingAddress.pinCode}</p>
                  <p>{viewInvoiceOrder.shippingAddress.country}</p>
                </div>
              </div>

              {/* Items Table */}
              <table className="w-full border-collapse border-y border-zinc-200">
                <thead>
                  <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] text-zinc-600">
                    <th className="py-2 text-left">Description</th>
                    <th className="py-2 text-left">Provider</th>
                    <th className="py-2 text-center">Qty</th>
                    <th className="py-2 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {viewInvoiceOrder.items.map((it, idx) => (
                    <tr key={it.itemId || `invoice-${viewInvoiceOrder.orderId}-item-${idx}`} className="py-2">
                      <td className="py-2 text-zinc-900 font-medium">
                        {it.title} ({it.mode})
                      </td>
                      <td className="py-2 text-zinc-500">{it.providerId}</td>
                      <td className="py-2 text-center">1</td>
                      <td className="py-2 text-right font-semibold">₹{it.partnerPrice.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Total calculation */}
              <div className="flex justify-end pt-2">
                <div className="w-56 space-y-1 text-right">
                  <div className="flex justify-between text-zinc-600">
                    <span>Taxable Subtotal:</span>
                    <span>₹{Math.round(viewInvoiceOrder.totalPartnerPrice * 0.82).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-zinc-600">
                    <span>GST (18% Output):</span>
                    <span>₹{Math.round(viewInvoiceOrder.totalPartnerPrice * 0.18).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between font-bold text-zinc-900 text-sm border-t border-zinc-200 pt-1">
                    <span>Total Amount Paid:</span>
                    <span>₹{viewInvoiceOrder.totalPartnerPrice.toLocaleString('en-IN')}</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-semibold block pt-1">
                    ✓ Paid Online via Razorpay
                  </span>
                </div>
              </div>

              <div className="border-t border-zinc-200 pt-4 text-[10px] text-zinc-400 text-center">
                This is a computer-generated tax invoice and requires no physical signature.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
