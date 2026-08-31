import React, { useState } from 'react';
import { 
  BadgePercent, 
  Tag, 
  Sparkles, 
  Calendar, 
  ArrowRight, 
  Copy, 
  Check, 
  Flame, 
  Clock,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { DataService } from '../services/dataService';
import { PromoOffer, PageView, CALevel } from '../types';

interface OffersPageProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const OffersPage: React.FC<OffersPageProps> = ({ onNavigate }) => {
  const [copiedCoupon, setCopiedCoupon] = useState<string | null>(null);
  const offers = DataService.getOffers(true);
  const coupons = DataService.getCoupons().filter(c => c.active !== false);

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCoupon(code);
    setTimeout(() => setCopiedCoupon(null), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-800 border border-rose-200/80 mb-3">
            <Flame className="w-3.5 h-3.5 text-rose-600" />
            <span>Authorized Partner Discounts & Deals</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            CA Course Hub Offers & Promo Campaigns
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Exclusive partner-sponsored concessions, multi-subject combo savings, and transparent coupon codes verified directly with partner academies.
          </p>
        </div>

        {/* Featured Campaigns Grid */}
        <div className="mb-14">
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>Active Discount Campaigns</span>
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {offers.map((offer) => (
              <div
                key={offer.id}
                id={`offer-card-${offer.id}`}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col md:flex-row hover:shadow-md transition duration-200"
              >
                {offer.bannerUrl && (
                  <div className="md:w-5/12 h-48 md:h-auto bg-slate-100 relative overflow-hidden">
                    <img
                      src={offer.bannerUrl}
                      alt={offer.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-black px-2.5 py-1 rounded-md shadow-xs">
                      {offer.discountText || 'SPECIAL OFFER'}
                    </div>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {offer.targetLevel && (
                      <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded">
                        {offer.targetLevel}
                      </span>
                    )}

                    <h3 className="text-lg font-bold text-slate-900 mt-2 mb-1">
                      {offer.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                      {offer.subtitle}
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-4 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>Valid until: {new Date(offer.endDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>

                    <button
                      onClick={() => onNavigate(offer.ctaPage || 'all-courses', offer.ctaParams)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold rounded-lg transition shadow-xs"
                    >
                      <span>{offer.ctaText || 'Claim Offer'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Coupon Codes Section */}
        <div>
          <h2 className="text-xl font-bold text-slate-900 mb-6 flex items-center gap-2">
            <Tag className="w-5 h-5 text-blue-600" />
            <span>Marketplace Coupon Codes</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {coupons.map((coupon) => (
              <div
                key={coupon.couponId}
                id={`coupon-card-${coupon.couponId}`}
                className="bg-white rounded-xl border border-dashed border-blue-300 p-5 shadow-xs flex flex-col justify-between hover:border-blue-500 transition relative"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-100">
                      {coupon.applicableLevels?.length ? coupon.applicableLevels.join(', ') : 'All CA Levels'}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">
                      {coupon.discountType === 'PERCENTAGE' ? `${coupon.discountValue}% OFF` : `₹${coupon.discountValue} FLAT OFF`}
                    </span>
                  </div>

                  <h3 className="text-base font-black text-slate-900 tracking-wide font-mono mt-2">
                    {coupon.couponCode}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 mb-4 leading-relaxed">
                    Apply code at checkout to unlock verified institutional discount.
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-[11px] text-slate-500">
                    Min Order: ₹{coupon.minimumOrderValue ? coupon.minimumOrderValue.toLocaleString('en-IN') : '0'}
                  </div>
                  <button
                    onClick={() => copyCode(coupon.couponCode)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:text-blue-900 transition bg-slate-50 px-2.5 py-1.5 rounded-md border border-slate-200"
                  >
                    {copiedCoupon === coupon.couponCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Code</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Guarantee Banner */}
        <div className="mt-14 p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 border border-blue-400/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">100% Genuine Partner Price Guarantee</h3>
              <p className="text-xs text-slate-300">All coupons and combo rates are reconciled directly with official faculty databases.</p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('all-courses')}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg transition shrink-0"
          >
            Explore All Courses
          </button>
        </div>

      </div>
    </div>
  );
};
