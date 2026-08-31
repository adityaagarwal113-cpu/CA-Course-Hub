import React, { useState } from 'react';
import { 
  Search, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Key, 
  PackageCheck, 
  MapPin, 
  User, 
  Phone, 
  ArrowLeft, 
  Copy,
  Sparkles,
  ShieldCheck,
  Building2,
  FileText,
  Download,
  AlertCircle,
  Check,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { PageView, Order, OrderStatus } from '../types';
import { DataService } from '../services/dataService';
import { Button } from '../components/ui/Button';

interface OrderTrackingPageProps {
  onNavigate: (page: PageView, params?: any) => void;
  orderId?: string;
  isNewOrder?: boolean;
}

export const OrderTrackingPage: React.FC<OrderTrackingPageProps> = ({
  onNavigate,
  orderId,
  isNewOrder = false,
}) => {
  const allOrders = DataService.getOrders();
  const [searchQuery, setSearchQuery] = useState(orderId || '');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(
    orderId 
      ? allOrders.find(o => o.orderId.toLowerCase() === orderId.toLowerCase()) || allOrders[0] || null
      : allOrders[0] || null
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const q = searchQuery.trim().toLowerCase();
    const found = allOrders.find(
      o => o.orderId.toLowerCase() === q || o.trackingNumber?.toLowerCase() === q
    );
    if (found) {
      setSelectedOrder(found);
    }
  };

  const handleCopy = (txt: string) => {
    navigator.clipboard?.writeText(txt);
    setCopiedKey(txt);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const providers = DataService.getProviders();

  // Milestone mapping
  const timelineMilestones: { key: OrderStatus; label: string; desc: string }[] = [
    { key: 'PAYMENT_SUCCESSFUL', label: 'Payment Successful', desc: 'UPI payment verified & recorded' },
    { key: 'ORDER_CONFIRMED', label: 'Order Confirmed', desc: 'Order queued for institute fulfillment' },
    { key: 'PROCESSING', label: 'Processing', desc: 'Study kit packed & player server key assigned' },
    { key: 'SENT_TO_PROVIDER', label: 'Sent to Provider', desc: 'Dispatched to authorized institute' },
    { key: 'COURSE_ACTIVATED', label: 'Course Activated', desc: 'LMS serial key ready for playback' },
    { key: 'COMPLETED', label: 'Completed', desc: 'Hardcopy books delivered & active in portal' },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Back button */}
      <button
        onClick={() => onNavigate('student-dashboard')}
        className="inline-flex items-center space-x-1.5 text-xs font-bold text-slate-600 hover:text-slate-950 transition cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Student Dashboard</span>
      </button>

      {/* Success banner if navigated from checkout */}
      {isNewOrder && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-950 p-6 rounded-3xl flex items-start space-x-4 shadow-sm animate-in fade-in">
          <div className="p-2 bg-emerald-600 text-white rounded-2xl shrink-0 mt-0.5">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif font-bold text-lg text-emerald-950">
              Payment Successful & Order Placed!
            </h3>
            <p className="text-xs sm:text-sm text-emerald-800 leading-relaxed">
              Your lecture enrollment and textbook fulfillment request have been registered. Live status updates, software serial keys, and courier AWB updates appear below as providers process your items.
            </p>
          </div>
        </div>
      )}

      {/* Tracking Search Box */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-1">
              <Truck className="w-4 h-4" />
              <span>Real-Time Logistics & Activation Tracker</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-slate-900">
              Track Order & License Keys
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Enter your Order ID (e.g. {allOrders[0]?.orderId || 'ORD-2026-1049'}) or Courier AWB.
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Enter Order ID / AWB..."
                className="w-full bg-slate-50 text-slate-900 pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:bg-white focus:outline-none focus:border-indigo-600"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            </div>
            <Button type="submit" variant="primary" size="sm">
              Track
            </Button>
          </form>
        </div>
      </div>

      {selectedOrder ? (
        <div className="space-y-6">
          {/* Order Header Summary */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
                  Order Reference
                </span>
                <h3 className="font-mono text-xl sm:text-2xl font-black text-slate-900">
                  #{selectedOrder.orderId}
                </h3>
                <span className="text-xs text-slate-500">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="bg-indigo-50 text-indigo-800 text-xs font-extrabold px-3 py-1.5 rounded-xl border border-indigo-200 uppercase">
                  Status: {selectedOrder.orderStatus ? selectedOrder.orderStatus.replace(/_/g, ' ') : selectedOrder.status}
                </span>
                <span className="text-base font-black text-slate-900">
                  Total Paid: ₹{selectedOrder.totalPartnerPrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Visual Step Progress Milestones */}
            <div className="space-y-4">
              <h4 className="font-serif text-sm font-bold text-slate-900 uppercase tracking-wider">
                Fulfillment Milestones Timeline
              </h4>

              <div className="relative pl-6 sm:pl-8 border-l-2 border-slate-200 space-y-6 py-2">
                {(selectedOrder.timeline && selectedOrder.timeline.length > 0 ? selectedOrder.timeline : [
                  { status: selectedOrder.orderStatus, title: 'Order Registered', description: 'Order recorded in the marketplace', timestamp: selectedOrder.createdAt }
                ]).map((entry: any, idx: number) => (
                  <div key={entry.id || `${selectedOrder.orderId}-timeline-${idx}-${entry.title}`} className="relative">
                    {/* Circle marker */}
                    <div className="absolute -left-[31px] sm:-left-[39px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold bg-indigo-600 ring-4 ring-indigo-50">
                      ✓
                    </div>

                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <h5 className="text-xs font-bold text-slate-900">
                          {entry.title}
                        </h5>
                        <span className="text-[10px] text-slate-400">
                          {new Date(entry.changedAt || entry.timestamp || Date.now()).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        {entry.actorName && (
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">
                            {entry.actorName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
                        {entry.message || entry.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* LMS Serial Key Box & Software Player Links */}
            <div className="bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-4 border border-slate-800">
              <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Key className="w-4 h-4" />
                <span>Active Software Serial Keys & Player Links</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedOrder.items.map((it, idx) => {
                  const serialKey = it.activationReference || it.serialKey || selectedOrder.licenseKey || `KEY-${selectedOrder.orderId.replace('ORD-', '')}-${idx + 1}`;
                  return (
                    <div key={it.itemId || `${selectedOrder.orderId}-item-${idx}`} className="bg-slate-800 p-4 rounded-xl border border-slate-700 space-y-2">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-xs text-white line-clamp-1">{it.title}</span>
                        <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded">
                          Active Key
                        </span>
                      </div>

                      <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800 flex items-center justify-between font-mono text-xs text-amber-400">
                        <span>{serialKey}</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(serialKey)}
                          className="text-slate-400 hover:text-white cursor-pointer text-[11px] font-sans font-bold flex items-center space-x-1"
                        >
                          {copiedKey === serialKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedKey === serialKey ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                        <span>Faculty: <strong className="text-white">{it.facultyName}</strong></span>
                        <a
                          href="https://vsmartacademy.com/student-login"
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-400 hover:underline flex items-center space-x-0.5 font-bold"
                        >
                          <span>Player Download</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Courier Dispatch & Hardcopy Books */}
            <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 space-y-3">
              <div className="flex items-center space-x-2 text-purple-700 text-xs font-bold uppercase tracking-wider">
                <Truck className="w-4 h-4" />
                <span>Physical Textbook Courier Shipment</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Courier Partner</span>
                  <span className="font-bold text-slate-900">{selectedOrder.courierPartner || 'Express Air Courier (BlueDart)'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">AWB Tracking Number</span>
                  <span className="font-bold text-slate-900 font-mono">{selectedOrder.trackingNumber || 'EXP-889104-IN'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Dispatch Status</span>
                  <span className="font-bold text-emerald-700">In Transit • Expected in 48 Hrs</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="font-serif font-bold text-lg text-slate-900">No Order Found</h3>
          <p className="text-xs text-slate-500">Please verify your order number and try again.</p>
        </div>
      )}
    </div>
  );
};
