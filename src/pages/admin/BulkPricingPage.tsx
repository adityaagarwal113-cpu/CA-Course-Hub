import React, { useState, useEffect } from 'react';
import { PageView, Course, Combo, CALevel } from '../../types';
import { DataService } from '../../services/dataService';
import { 
  Percent, 
  IndianRupee, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle, 
  Sliders, 
  RefreshCw, 
  Filter, 
  AlertCircle
} from 'lucide-react';

interface BulkPricingPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const BulkPricingPage: React.FC<BulkPricingPageProps> = ({ onNavigate }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [targetType, setTargetType] = useState<'COURSES' | 'COMBOS'>('COURSES');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [filterFaculty, setFilterFaculty] = useState<string>('ALL');
  const [filterProvider, setFilterProvider] = useState<string>('ALL');

  // Adjustment config
  const [operation, setOperation] = useState<'PERCENT_DISCOUNT' | 'PERCENT_INCREASE' | 'FLAT_DISCOUNT' | 'FLAT_INCREASE'>('PERCENT_DISCOUNT');
  const [adjustValue, setAdjustValue] = useState<number>(10);
  const [appliedCount, setAppliedCount] = useState<number | null>(null);

  const loadData = () => {
    setCourses(DataService.getCourses());
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const faculties = Array.from(new Set(courses.map(c => c.facultyName))).sort();
  const providers = Array.from(new Set(courses.map(c => c.providerName || 'VSmart Academy'))).sort();

  // Matching items
  const matchingCourses = courses.filter(c => {
    if (filterLevel !== 'ALL' && c.level !== filterLevel) return false;
    if (filterFaculty !== 'ALL' && c.facultyName !== filterFaculty) return false;
    if (filterProvider !== 'ALL' && (c.providerName || 'VSmart Academy') !== filterProvider) return false;
    return true;
  });

  const calculateNewPrice = (currentPrice: number, mrp: number): number => {
    const val = Number(adjustValue) || 0;
    let newPrice = currentPrice;

    if (operation === 'PERCENT_DISCOUNT') {
      newPrice = Math.round(currentPrice * (1 - val / 100));
    } else if (operation === 'PERCENT_INCREASE') {
      newPrice = Math.round(currentPrice * (1 + val / 100));
    } else if (operation === 'FLAT_DISCOUNT') {
      newPrice = Math.max(100, currentPrice - val);
    } else if (operation === 'FLAT_INCREASE') {
      newPrice = currentPrice + val;
    }

    return Math.min(newPrice, mrp);
  };

  const handleApplyBulkPricing = () => {
    if (matchingCourses.length === 0) return;
    if (!confirm(`Are you sure you want to update prices for ${matchingCourses.length} items?`)) return;

    let updated = 0;
    matchingCourses.forEach(c => {
      const newPartnerPrice = calculateNewPrice(c.partnerPrice, c.mrp);
      DataService.updateCourse(c.courseId, {
        partnerPrice: newPartnerPrice,
        discountAmount: c.mrp - newPartnerPrice,
        discountPercentage: Math.round(((c.mrp - newPartnerPrice) / c.mrp) * 100)
      });
      updated++;
    });

    setAppliedCount(updated);
    loadData();
    setTimeout(() => setAppliedCount(null), 4000);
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
              <Sliders className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Bulk Pricing & Discount Engine
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Execute batch price revisions across faculties, curriculum tiers, and authorized institutes in real time.
              </p>
            </div>
          </div>
        </div>
      </div>

      {appliedCount !== null && (
        <div className="mb-8 p-5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-emerald-900">
          <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
          <div>
            <h4 className="font-bold text-sm">Bulk Price Revision Applied!</h4>
            <p className="text-xs text-emerald-700 mt-0.5">
              Successfully updated prices for {appliedCount} courses.
            </p>
          </div>
        </div>
      )}

      {/* Control Panel: Filters & Calculation Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Step 1: Target Selection */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Filter className="w-4 h-4 text-indigo-600" /> 1. Select Target Batches
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">CA Level</label>
            <select
              value={filterLevel}
              onChange={e => setFilterLevel(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All CA Levels</option>
              <option value="CA Final">CA Final</option>
              <option value="CA Intermediate">CA Intermediate</option>
              <option value="CA Foundation">CA Foundation</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Faculty Mentor</label>
            <select
              value={filterFaculty}
              onChange={e => setFilterFaculty(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Faculties</option>
              {faculties.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Academy / Provider</label>
            <select
              value={filterProvider}
              onChange={e => setFilterProvider(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Providers</option>
              {providers.map(p => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="pt-2 text-xs text-indigo-700 font-semibold bg-indigo-50/70 p-3 rounded-xl">
            {matchingCourses.length} Courses Selected for Price Revision
          </div>
        </div>

        {/* Step 2: Price Adjustment Rule */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600" /> 2. Define Price Adjustment
          </h3>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Adjustment Mode</label>
            <select
              value={operation}
              onChange={e => setOperation(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500"
            >
              <option value="PERCENT_DISCOUNT">Decrease Price by Percentage (%)</option>
              <option value="PERCENT_INCREASE">Increase Price by Percentage (%)</option>
              <option value="FLAT_DISCOUNT">Decrease Price by Flat Amount (₹)</option>
              <option value="FLAT_INCREASE">Increase Price by Flat Amount (₹)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Adjustment Magnitude {operation.includes('PERCENT') ? '(%)' : '(₹)'}
            </label>
            <input
              type="number"
              min={1}
              value={adjustValue}
              onChange={e => setAdjustValue(Number(e.target.value))}
              className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="pt-4">
            <button
              onClick={handleApplyBulkPricing}
              disabled={matchingCourses.length === 0}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
            >
              <RefreshCw className="w-4 h-4" /> Apply to {matchingCourses.length} Courses Now
            </button>
          </div>
        </div>

        {/* Step 3: Explanation & Guardrails */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 space-y-3 text-xs text-slate-600">
          <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500" /> Marketplace Safety Guardrails
          </h3>
          <p>
            • Price adjustments never exceed the product MRP cap.
          </p>
          <p>
            • Discount amount and discount percentage calculations update atomically for each product.
          </p>
          <p>
            • All bulk price actions are logged with administrative audit trail timestamps.
          </p>
        </div>
      </div>

      {/* Live Preview Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">
            Live Preview of Impacted Courses ({matchingCourses.length})
          </h3>
          <span className="text-xs text-slate-500 font-medium">New price calculated live</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100/70 text-slate-700 uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="p-3">Course Name</th>
                <th className="p-3">Faculty</th>
                <th className="p-3">Level</th>
                <th className="p-3">MRP (₹)</th>
                <th className="p-3">Current Partner Price (₹)</th>
                <th className="p-3 font-bold text-indigo-700">Projected New Price (₹)</th>
                <th className="p-3 text-right">Effective Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matchingCourses.map(c => {
                const projected = calculateNewPrice(c.partnerPrice, c.mrp);
                const projectedDiscount = c.mrp - projected;
                const projectedPercent = Math.round((projectedDiscount / c.mrp) * 100);

                return (
                  <tr key={c.courseId} className="hover:bg-slate-50">
                    <td className="p-3 font-semibold text-slate-900">{c.courseName}</td>
                    <td className="p-3 text-slate-700">{c.facultyName}</td>
                    <td className="p-3 text-slate-600">{c.level}</td>
                    <td className="p-3 text-slate-400 line-through">₹{c.mrp.toLocaleString('en-IN')}</td>
                    <td className="p-3 text-slate-700">₹{c.partnerPrice.toLocaleString('en-IN')}</td>
                    <td className="p-3 font-extrabold text-indigo-600">
                      ₹{projected.toLocaleString('en-IN')}
                    </td>
                    <td className="p-3 text-right font-bold text-emerald-600">
                      Save ₹{projectedDiscount.toLocaleString('en-IN')} ({projectedPercent}% OFF)
                    </td>
                  </tr>
                );
              })}
              {matchingCourses.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500">
                    No courses match the selected filters.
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
