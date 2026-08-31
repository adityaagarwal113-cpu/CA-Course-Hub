import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  KeyRound, 
  Truck, 
  ExternalLink, 
  ShieldCheck, 
  AlertCircle, 
  Send,
  User,
  MapPin,
  FileText,
  Calendar,
  Layers,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DataService, subscribeToData } from '../services/dataService';
import { Order, OrderItem, Provider, ItemFulfillmentStatus, ActivationStatus } from '../types';

interface ProviderDashboardPageProps {
  onNavigate: (page: string, param?: string) => void;
}

export const ProviderDashboardPage: React.FC<ProviderDashboardPageProps> = ({ onNavigate }) => {
  const { user, activeProviderId, switchRole } = useAuth();
  const [providers, setProviders] = useState<Provider[]>([]);
  const [currentProviderId, setCurrentProviderId] = useState<string>(activeProviderId || 'prov_vsmart');
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedItem, setSelectedItem] = useState<OrderItem | null>(null);

  // Form states for fulfillment update
  const [fulfillmentStatus, setFulfillmentStatus] = useState<ItemFulfillmentStatus>('ACTIVATED');
  const [activationStatus, setActivationStatus] = useState<ActivationStatus>('ACTIVE');
  const [licenseKeyInput, setLicenseKeyInput] = useState('');
  const [accessUrlInput, setAccessUrlInput] = useState('');
  const [trackingNumberInput, setTrackingNumberInput] = useState('');
  const [courierPartnerInput, setCourierPartnerInput] = useState('DTDC Express');
  const [providerNotesInput, setProviderNotesInput] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const loadData = () => {
    const allProviders = DataService.getProviders();
    setProviders(allProviders);
    const providerOrders = DataService.getOrdersByProvider(currentProviderId);
    setOrders(providerOrders);
  };

  useEffect(() => {
    loadData();
    const unsub = subscribeToData(loadData);
    return unsub;
  }, [currentProviderId]);

  const activeProvider = providers.find(p => p.providerId === currentProviderId) || providers[0];

  // Stats calculation
  const totalItemsAssigned = orders.reduce((acc, order) => {
    return acc + order.items.filter(it => it.providerId === currentProviderId).length;
  }, 0);

  const pendingActivationItems = orders.reduce((acc, order) => {
    return acc + order.items.filter(it => it.providerId === currentProviderId && it.activationStatus !== 'ACTIVE').length;
  }, 0);

  const activeItemsCount = orders.reduce((acc, order) => {
    return acc + order.items.filter(it => it.providerId === currentProviderId && it.activationStatus === 'ACTIVE').length;
  }, 0);

  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.orderId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.studentEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.items.some(it => it.title.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (statusFilter === 'pending') {
      return order.items.some(it => it.providerId === currentProviderId && it.activationStatus !== 'ACTIVE');
    }
    if (statusFilter === 'active') {
      return order.items.every(it => it.providerId !== currentProviderId || it.activationStatus === 'ACTIVE');
    }
    return true;
  });

  const openItemModal = (order: Order, item: OrderItem) => {
    setSelectedOrder(order);
    setSelectedItem(item);
    setFulfillmentStatus(item.fulfillmentStatus || 'ACTIVATED');
    setActivationStatus(item.activationStatus || 'ACTIVE');
    setLicenseKeyInput(item.activationReference || order.licenseKey || `KEY-${order.orderId.replace('ORD-', '')}-${Math.floor(1000 + Math.random() * 9000)}`);
    setAccessUrlInput(item.accessUrl || (
      currentProviderId === 'prov_aldine' ? 'https://player.aldine.edu.in/login' :
      currentProviderId === 'prov_bbvirtus' ? 'https://bbvirtuals.com/login' :
      'https://vsmartacademy.com/student-login'
    ));
    setTrackingNumberInput(order.trackingNumber || `AWB-${Math.floor(100000 + Math.random() * 900000)}`);
    setCourierPartnerInput(order.courierPartner || 'BlueDart Express');
    setProviderNotesInput(order.providerNotes || 'Serial key assigned and dispatch ticket confirmed.');
  };

  const handleSaveItemFulfillment = () => {
    if (!selectedOrder || !selectedItem) return;
    setIsUpdating(true);

    try {
      DataService.updateOrderItemFulfillment(selectedOrder.orderId, selectedItem.itemId, {
        fulfillmentStatus,
        activationStatus,
        accessUrl: accessUrlInput,
        activationReference: licenseKeyInput,
        providerNotes: providerNotesInput,
        actorName: `${activeProvider?.providerName || 'Provider'} Ops`,
        actorRole: 'provider',
      });

      setSuccessMsg(`Fulfillment updated for ${selectedItem.title}!`);
      setTimeout(() => {
        setSuccessMsg('');
        setSelectedOrder(null);
        setSelectedItem(null);
      }, 1200);
    } catch (e: any) {
      console.error(e);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF9] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header with Provider Switcher */}
        <div className="bg-white border border-[#EBE8E0] rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#C59B27]/10 border border-[#C59B27]/20 flex items-center justify-center text-[#9E7B1D]">
              <Building2 className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#C59B27]/15 text-[#9E7B1D] tracking-wide uppercase">
                  Partner Fulfillment Console
                </span>
                <span className="flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" /> Direct Faculty API
                </span>
              </div>
              <h1 className="text-2xl font-serif font-bold text-[#1E293B] mt-1">
                {activeProvider?.providerName || 'Partner Portal'}
              </h1>
              <p className="text-sm text-[#64748B]">
                Fulfill assigned lecture serial keys, dispatch study material kits, and manage active student access.
              </p>
            </div>
          </div>

          {/* Provider Switcher for testing all integrated academies */}
          <div className="flex items-center gap-3 bg-[#F8F6F0] p-2 rounded-xl border border-[#EBE8E0]">
            <span className="text-xs font-semibold text-[#64748B] uppercase tracking-wider pl-2">
              Viewing As:
            </span>
            <select
              value={currentProviderId}
              onChange={(e) => {
                const newId = e.target.value;
                setCurrentProviderId(newId);
                switchRole('provider', newId);
              }}
              className="bg-white border border-[#DDD8CE] rounded-lg px-3 py-1.5 text-sm font-medium text-[#1E293B] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#C59B27]"
            >
              {providers.map(p => (
                <option key={p.providerId} value={p.providerId}>
                  {p.providerName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white border border-[#EBE8E0] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between text-[#64748B] text-sm">
              <span>Assigned Items</span>
              <Layers className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-3xl font-serif font-bold text-[#1E293B] mt-2">
              {totalItemsAssigned}
            </p>
            <p className="text-xs text-[#64748B] mt-1">Across {orders.length} student orders</p>
          </div>

          <div className="bg-white border border-[#EBE8E0] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between text-[#64748B] text-sm">
              <span>Pending Activation</span>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <p className="text-3xl font-serif font-bold text-amber-600 mt-2">
              {pendingActivationItems}
            </p>
            <p className="text-xs text-amber-700 mt-1">Awaiting key issuance or material packing</p>
          </div>

          <div className="bg-white border border-[#EBE8E0] rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between text-[#64748B] text-sm">
              <span>Fully Activated</span>
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <p className="text-3xl font-serif font-bold text-emerald-600 mt-2">
              {activeItemsCount}
            </p>
            <p className="text-xs text-emerald-700 mt-1">Students learning via verified player keys</p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white border border-[#EBE8E0] rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              placeholder="Search by Order ID, Student Name, Email, Course..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#F8F6F0] border border-[#EBE8E0] rounded-xl text-sm text-[#1E293B] placeholder-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C59B27] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-[#64748B]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-[#F8F6F0] border border-[#EBE8E0] rounded-xl px-3 py-2 text-sm text-[#1E293B] focus:outline-none focus:ring-2 focus:ring-[#C59B27]"
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending Activation</option>
              <option value="active">Activated / Fulfilled</option>
            </select>
          </div>
        </div>

        {/* Orders & Items Table */}
        <div className="bg-white border border-[#EBE8E0] rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-[#EBE8E0] bg-[#FAF8F3] flex items-center justify-between">
            <h3 className="font-serif font-bold text-[#1E293B] text-lg">
              Fulfillment Work Queue ({filteredOrders.length})
            </h3>
            <span className="text-xs text-[#64748B]">
              Showing items assigned to {activeProvider?.providerName}
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-[#F3EFE6] flex items-center justify-center mx-auto mb-4 text-[#94A3B8]">
                <Building2 className="w-8 h-8" />
              </div>
              <h3 className="font-serif font-bold text-[#1E293B] text-lg">No orders matching your criteria</h3>
              <p className="text-sm text-[#64748B] max-w-md mx-auto mt-1">
                All assigned courses have been processed or no orders match your search keyword.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EBE8E0]">
              {filteredOrders.map(order => {
                const assignedItems = order.items.filter(it => it.providerId === currentProviderId);

                return (
                  <div key={order.orderId} className="p-6 hover:bg-[#FDFCF9] transition-colors">
                    {/* Order Meta Header */}
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F0ECE1]">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-lg bg-[#1E293B] text-white font-mono text-sm font-semibold">
                          #{order.orderId}
                        </span>
                        <div className="flex items-center gap-2 text-xs text-[#64748B]">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-[#64748B]" />
                          <div>
                            <p className="text-xs font-semibold text-[#1E293B]">{order.studentName}</p>
                            <p className="text-[11px] text-[#64748B]">{order.studentEmail} • {order.studentMobile}</p>
                          </div>
                        </div>

                        {typeof order.shippingAddress === 'object' && order.shippingAddress && (
                          <div className="hidden lg:flex items-center gap-2 pl-4 border-l border-[#EBE8E0]">
                            <MapPin className="w-4 h-4 text-[#64748B]" />
                            <div className="text-[11px] text-[#64748B] max-w-xs truncate">
                              {order.shippingAddress.city}, {order.shippingAddress.state} ({order.shippingAddress.pinCode})
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Order Items assigned to this Provider */}
                    <div className="mt-4 space-y-3">
                      {assignedItems.map(item => {
                        const isItemActive = item.activationStatus === 'ACTIVE';

                        return (
                          <div 
                            key={item.itemId}
                            className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F8F6F0] p-4 rounded-xl border border-[#EBE8E0]"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                  isItemActive ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {item.activationStatus || 'PENDING'}
                                </span>
                                <span className="text-xs font-medium text-[#64748B]">
                                  {item.mode} • {item.views} • {item.validity}
                                </span>
                              </div>
                              <h4 className="font-semibold text-sm text-[#1E293B]">{item.title}</h4>
                              <p className="text-xs text-[#64748B]">Faculty: <strong className="text-[#334155]">{item.facultyName}</strong> | Subject: {item.subject}</p>
                            </div>

                            <div className="flex items-center gap-3">
                              {item.activationReference && (
                                <div className="hidden sm:block text-right">
                                  <p className="text-[11px] text-[#64748B]">Serial Key</p>
                                  <p className="text-xs font-mono font-bold text-[#1E293B]">{item.activationReference}</p>
                                </div>
                              )}

                              <button
                                onClick={() => openItemModal(order, item)}
                                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#1E293B] text-white hover:bg-[#334155] transition-colors shadow-sm flex items-center gap-1.5"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                                Manage Fulfillment
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>

      {/* Modal: Item Fulfillment Editor */}
      {selectedOrder && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-[#EBE8E0] max-h-[90vh] overflow-y-auto space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-[#EBE8E0]">
              <div>
                <span className="text-xs font-semibold text-[#9E7B1D] uppercase tracking-wider">
                  Order #{selectedOrder.orderId}
                </span>
                <h3 className="text-lg font-serif font-bold text-[#1E293B] mt-0.5">
                  Fulfill Course Enrollment
                </h3>
              </div>
              <button 
                onClick={() => { setSelectedOrder(null); setSelectedItem(null); }}
                className="text-[#94A3B8] hover:text-[#1E293B] text-sm font-semibold p-1"
              >
                ✕
              </button>
            </div>

            {successMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                {successMsg}
              </div>
            )}

            <div className="bg-[#FAF8F3] p-4 rounded-xl border border-[#EBE8E0] space-y-2 text-xs">
              <p className="font-semibold text-sm text-[#1E293B]">{selectedItem.title}</p>
              <p className="text-[#64748B]">
                Student: <strong className="text-[#1E293B]">{selectedOrder.studentName}</strong> ({selectedOrder.studentEmail})
              </p>
              <p className="text-[#64748B]">
                Delivery Mode: <strong className="text-[#1E293B]">{selectedItem.mode}</strong> | Views & Validity: <strong>{selectedItem.views} / {selectedItem.validity}</strong>
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Activation Status
                  </label>
                  <select
                    value={activationStatus}
                    onChange={(e) => setActivationStatus(e.target.value as ActivationStatus)}
                    className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl px-3 py-2 text-sm text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                  >
                    <option value="ACTIVE">ACTIVE (Access Enabled)</option>
                    <option value="PENDING">PENDING</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="REVOKED">REVOKED</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Item Fulfillment State
                  </label>
                  <select
                    value={fulfillmentStatus}
                    onChange={(e) => setFulfillmentStatus(e.target.value as ItemFulfillmentStatus)}
                    className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl px-3 py-2 text-sm text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                  >
                    <option value="ACTIVATED">ACTIVATED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="ACTIVATION_PENDING">ACTIVATION_PENDING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Serial Key / License Token
                </label>
                <input
                  type="text"
                  value={licenseKeyInput}
                  onChange={(e) => setLicenseKeyInput(e.target.value)}
                  placeholder="e.g. VSMART-TAX-2026-X891"
                  className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl px-3 py-2 text-sm font-mono text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Course Player / Access URL (Secure)
                </label>
                <input
                  type="url"
                  value={accessUrlInput}
                  onChange={(e) => setAccessUrlInput(e.target.value)}
                  placeholder="https://player.provider.com"
                  className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl px-3 py-2 text-sm text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Courier Partner (For Books)
                  </label>
                  <input
                    type="text"
                    value={courierPartnerInput}
                    onChange={(e) => setCourierPartnerInput(e.target.value)}
                    placeholder="DTDC / BlueDart"
                    className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl px-3 py-2 text-sm text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#475569] mb-1">
                    Courier Tracking AWB
                  </label>
                  <input
                    type="text"
                    value={trackingNumberInput}
                    onChange={(e) => setTrackingNumberInput(e.target.value)}
                    placeholder="AWB-8829104"
                    className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl px-3 py-2 text-sm font-mono text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1">
                  Fulfillment Notes
                </label>
                <textarea
                  rows={2}
                  value={providerNotesInput}
                  onChange={(e) => setProviderNotesInput(e.target.value)}
                  placeholder="Notes for student dashboard and order tracking..."
                  className="w-full bg-[#F8F6F0] border border-[#DDD8CE] rounded-xl p-3 text-sm text-[#1E293B] focus:ring-2 focus:ring-[#C59B27]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE8E0]">
              <button
                type="button"
                onClick={() => { setSelectedOrder(null); setSelectedItem(null); }}
                className="px-4 py-2 text-sm font-semibold text-[#64748B] hover:text-[#1E293B]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveItemFulfillment}
                disabled={isUpdating}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-[#C59B27] text-white hover:bg-[#B38A1F] transition-colors shadow-sm disabled:opacity-50 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {isUpdating ? 'Updating...' : 'Confirm & Save Fulfillment'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
