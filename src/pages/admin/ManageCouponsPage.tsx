import React, { useState, useEffect } from 'react';
import { PageView, Coupon, CouponDiscountType, CALevel } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  Tag, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Calendar, 
  Percent, 
  IndianRupee, 
  ArrowLeft,
  Search
} from 'lucide-react';

interface ManageCouponsPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ManageCouponsPage: React.FC<ManageCouponsPageProps> = ({ onNavigate }) => {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [search, setSearch] = useState('');

  // Form fields
  const [couponCode, setCouponCode] = useState('');
  const [discountType, setDiscountType] = useState<CouponDiscountType>('FIXED');
  const [discountValue, setDiscountValue] = useState<number>(500);
  const [minimumOrderValue, setMinimumOrderValue] = useState<number>(4000);
  const [maximumDiscount, setMaximumDiscount] = useState<number>(2000);
  const [validFrom, setValidFrom] = useState('2026-01-01');
  const [validUntil, setValidUntil] = useState('2026-12-31');
  const [usageLimit, setUsageLimit] = useState<number>(500);
  const [active, setActive] = useState(true);

  const loadCoupons = () => {
    setCoupons(DataService.getCoupons());
  };

  useEffect(() => {
    loadCoupons();
    const unsub = DataService.subscribeToData?.(loadCoupons);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setCouponCode('');
    setDiscountType('FIXED');
    setDiscountValue(500);
    setMinimumOrderValue(4000);
    setMaximumDiscount(2000);
    setValidFrom(new Date().toISOString().split('T')[0]);
    setValidUntil('2026-12-31');
    setUsageLimit(500);
    setActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (c: Coupon) => {
    setEditingCoupon(c);
    setCouponCode(c.couponCode);
    setDiscountType(c.discountType);
    setDiscountValue(c.discountValue);
    setMinimumOrderValue(c.minimumOrderValue);
    setMaximumDiscount(c.maximumDiscount || 0);
    setValidFrom(c.validFrom.split('T')[0]);
    setValidUntil(c.validUntil.split('T')[0]);
    setUsageLimit(c.usageLimit || 500);
    setActive(c.active);
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    if (editingCoupon) {
      DataService.updateCoupon(editingCoupon.couponId, {
        couponCode: couponCode.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minimumOrderValue: Number(minimumOrderValue),
        maximumDiscount: discountType === 'PERCENTAGE' ? Number(maximumDiscount) : undefined,
        validFrom: new Date(validFrom).toISOString(),
        validUntil: new Date(validUntil).toISOString(),
        usageLimit: Number(usageLimit),
        active
      });
    } else {
      DataService.addCoupon({
        couponCode: couponCode.trim().toUpperCase(),
        discountType,
        discountValue: Number(discountValue),
        minimumOrderValue: Number(minimumOrderValue),
        maximumDiscount: discountType === 'PERCENTAGE' ? Number(maximumDiscount) : undefined,
        validFrom: new Date(validFrom).toISOString(),
        validUntil: new Date(validUntil).toISOString(),
        usageLimit: Number(usageLimit),
        active
      });
    }

    setShowModal(false);
    loadCoupons();
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this coupon?')) {
      DataService.deleteCoupon(id);
      loadCoupons();
    }
  };

  const filteredCoupons = coupons.filter(c => 
    c.couponCode.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Top Navigation */}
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
              <Tag className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Marketplace Coupons & Promos
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Manage promo codes, discount percentages, cart minimums, and usage limits.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition flex items-center gap-2 shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create New Coupon
        </button>
      </div>

      {/* Search & Stats Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search coupon code..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="text-xs text-slate-500 font-medium">
          Total Coupons: <span className="font-bold text-slate-900">{coupons.length}</span> (Active: {coupons.filter(c => c.active).length})
        </div>
      </div>

      {/* Coupons Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-700 text-xs uppercase font-semibold">
              <tr>
                <th className="p-4">Coupon Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min. Cart Value</th>
                <th className="p-4">Usage (Used / Limit)</th>
                <th className="p-4">Validity</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCoupons.map(c => (
                <tr key={c.couponId} className="hover:bg-slate-50/70 transition">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-700 font-mono font-bold text-xs rounded-lg border border-indigo-200">
                        {c.couponCode}
                      </span>
                    </div>
                  </td>
                  <td className="p-4 font-semibold text-slate-900">
                    {c.discountType === 'PERCENTAGE' ? (
                      <span className="flex items-center gap-1 text-indigo-600">
                        <Percent className="w-3.5 h-3.5" /> {c.discountValue}% OFF {c.maximumDiscount ? `(Cap: ₹${c.maximumDiscount})` : ''}
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-emerald-600">
                        <IndianRupee className="w-3.5 h-3.5" /> ₹{c.discountValue} FLAT OFF
                      </span>
                    )}
                  </td>
                  <td className="p-4 text-slate-700">
                    ₹{c.minimumOrderValue.toLocaleString('en-IN')}
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-slate-900">{c.usedCount}</span>
                    <span className="text-slate-400"> / {c.usageLimit || '∞'}</span>
                  </td>
                  <td className="p-4 text-xs text-slate-600">
                    <div>From: {new Date(c.validFrom).toLocaleDateString('en-IN')}</div>
                    <div>To: {new Date(c.validUntil).toLocaleDateString('en-IN')}</div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                      c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {c.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEdit(c)}
                        className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                        title="Edit Coupon"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(c.couponId)}
                        className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete Coupon"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editingCoupon ? 'Edit Coupon' : 'Create New Coupon'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Coupon Promo Code *</label>
                <input
                  type="text"
                  required
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. MAY2026, RANKER10"
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm font-mono font-bold focus:ring-2 focus:ring-indigo-500 uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={e => setDiscountType(e.target.value as CouponDiscountType)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="FIXED">Flat INR Discount (₹)</option>
                    <option value="PERCENTAGE">Percentage Discount (%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Discount Value *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={discountValue}
                    onChange={e => setDiscountValue(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Min. Order Value (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={minimumOrderValue}
                    onChange={e => setMinimumOrderValue(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                {discountType === 'PERCENTAGE' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Max Discount Cap (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={maximumDiscount}
                      onChange={e => setMaximumDiscount(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
                {discountType === 'FIXED' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Usage Limit</label>
                    <input
                      type="number"
                      min={1}
                      value={usageLimit}
                      onChange={e => setUsageLimit(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Valid From</label>
                  <input
                    type="date"
                    value={validFrom}
                    onChange={e => setValidFrom(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Valid Until</label>
                  <input
                    type="date"
                    value={validUntil}
                    onChange={e => setValidUntil(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={active}
                  onChange={e => setActive(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                />
                <label htmlFor="activeCheck" className="text-xs font-semibold text-slate-800 cursor-pointer">
                  Activate this coupon immediately
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-xl text-xs font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 shadow-sm"
                >
                  {editingCoupon ? 'Save Changes' : 'Create Coupon'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
