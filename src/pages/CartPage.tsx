import React from 'react';
import { 
  ShoppingCart, 
  Trash2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  ArrowLeft,
  BookOpen,
  Layers,
  Truck,
  CheckCircle2
} from 'lucide-react';
import { PageView, Course, Combo } from '../types';
import { useCart } from '../context/CartContext';

interface CartPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const CartPage: React.FC<CartPageProps> = ({ onNavigate }) => {
  const { items, removeItem, clearCart, totalMrp, totalPartnerPrice, totalSavings } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-zinc-100 text-zinc-800 flex items-center justify-center mx-auto border border-zinc-200 shadow-xs">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-3xl font-serif font-bold text-zinc-900">Your Cart is Empty</h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto font-sans leading-relaxed">
            Browse our CA Final, Intermediate, and Foundation catalogue to add authorized lecture batches and high-discount combo packs.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
          <button
            onClick={() => onNavigate('all-courses')}
            className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer transition-colors"
          >
            Browse All Courses
          </button>
          <button
            onClick={() => onNavigate('combos')}
            className="px-5 py-2.5 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          >
            Explore Combo Packages (Save 28%)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="text-3xl font-serif font-bold text-zinc-900">
            Shopping Cart
          </h1>
          <p className="text-xs text-zinc-500 mt-1 font-sans">
            Review your {items.length} selected {items.length === 1 ? 'course batch' : 'course batches'} and authorized partner prices.
          </p>
        </div>

        <div className="flex items-center space-x-4">
          <button
            onClick={() => onNavigate('all-courses')}
            className="text-xs text-zinc-600 hover:text-zinc-900 font-semibold flex items-center space-x-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span>Continue Shopping</span>
          </button>
          <span className="text-zinc-300">|</span>
          <button
            onClick={clearCart}
            className="text-xs text-rose-600 font-semibold hover:underline cursor-pointer"
          >
            Clear Cart
          </button>
        </div>
      </div>

      {/* Cart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Cart Item List */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((cartItem) => {
            const isCourse = cartItem.itemType === 'course';
            const courseObj = isCourse ? (cartItem.item as Course) : null;
            const comboObj = !isCourse ? (cartItem.item as Combo) : null;
            const title = isCourse ? courseObj!.courseName : comboObj!.comboName;
            const subject = isCourse ? courseObj!.subject : comboObj!.subjects.join(', ');
            const imageUrl = cartItem.item.imageUrl;
            const facultyName = cartItem.item.facultyName;
            const level = cartItem.item.level;

            return (
              <div
                key={cartItem.cartItemId}
                className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-xs space-y-4 relative flex flex-col sm:flex-row gap-5 items-start justify-between hover:border-zinc-300 transition-colors"
              >
                <div className="flex gap-4 w-full sm:w-auto flex-1">
                  <img
                    src={imageUrl}
                    alt={title}
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover border border-zinc-100 shrink-0 bg-zinc-100"
                  />

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <span className="bg-zinc-100 text-zinc-800 text-[10px] font-bold px-2 py-0.5 rounded border border-zinc-200 uppercase tracking-wider">
                        {level}
                      </span>
                      <span className="text-[11px] font-semibold text-zinc-500 truncate flex items-center">
                        {isCourse ? (
                          <>
                            <BookOpen className="w-3 h-3 mr-1 text-zinc-400" />
                            {subject}
                          </>
                        ) : (
                          <>
                            <Layers className="w-3 h-3 mr-1 text-zinc-400" />
                            {comboObj?.subjects.length} Subjects Combo
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="font-serif font-bold text-zinc-900 text-base leading-snug">
                      {title}
                    </h3>

                    <p className="text-xs text-zinc-600">
                      Faculty: <strong className="text-zinc-900 font-semibold">{facultyName}</strong>
                    </p>

                    {/* Metadata chips */}
                    <div className="flex flex-wrap gap-1.5 text-[10px] font-medium text-zinc-600 pt-1">
                      <span className="bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">
                        Mode: {cartItem.selectedMode}
                      </span>
                      <span className="bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">
                        Attempt: {cartItem.selectedAttempt}
                      </span>
                      <span className="bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">
                        {cartItem.selectedValidity} • {cartItem.selectedViews}
                      </span>
                      <span className="bg-zinc-100 px-2 py-0.5 rounded-md border border-zinc-200">
                        Qty: 1
                      </span>
                    </div>
                  </div>
                </div>

                {/* Price & Remove */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t sm:border-t-0 pt-3 sm:pt-0 border-zinc-100 shrink-0">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-zinc-400 line-through block font-medium">
                      MRP: ₹{cartItem.mrp.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xl font-bold font-sans text-zinc-900">
                      ₹{cartItem.partnerPrice.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-emerald-700 font-bold block">
                      Save ₹{cartItem.discountAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <button
                    onClick={() => removeItem(cartItem.cartItemId)}
                    className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer mt-2"
                    title="Remove from cart"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <div className="pt-2">
            <button
              onClick={() => onNavigate('all-courses')}
              className="inline-flex items-center space-x-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>← Add More Courses to Cart</span>
            </button>
          </div>
        </div>

        {/* Right 1 Col: Summary & Checkout CTA */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 space-y-5 shadow-xs sticky top-24">
            <h3 className="font-serif font-bold text-lg text-zinc-900 border-b border-zinc-100 pb-3">
              Order Summary
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between text-zinc-600">
                <span>Standard Institute MRP:</span>
                <span className="line-through font-medium font-sans">₹{totalMrp.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-emerald-800 font-bold bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                <span className="flex items-center">
                  <Sparkles className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  Partner Price Savings:
                </span>
                <span className="font-sans">-₹{totalSavings.toLocaleString('en-IN')}</span>
              </div>

              <div className="flex justify-between text-zinc-600">
                <span>Doorstep Courier Material Dispatch:</span>
                <span className="text-emerald-700 font-bold uppercase text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  FREE
                </span>
              </div>

              <div className="flex justify-between text-zinc-600">
                <span>Direct LMS License Activation:</span>
                <span className="text-emerald-700 font-bold uppercase text-[10px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  INCLUDED
                </span>
              </div>
            </div>

            <div className="border-t border-zinc-200 pt-3 flex items-baseline justify-between">
              <div>
                <span className="text-xs font-bold text-zinc-700 uppercase tracking-wider block">
                  Final Payable Amount
                </span>
                <span className="text-[11px] text-zinc-400 font-medium font-sans">Validated at checkout</span>
              </div>
              <span className="text-2xl font-bold font-sans text-zinc-900">
                ₹{totalPartnerPrice.toLocaleString('en-IN')}
              </span>
            </div>

            <button
              onClick={() => onNavigate('checkout')}
              className="w-full py-3.5 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold text-xs shadow-xs transition-all flex items-center justify-center space-x-2 cursor-pointer uppercase tracking-wider"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="space-y-2 text-[11px] text-zinc-500 pt-2 border-t border-zinc-100">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Authorized Faculty License Assurance</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                <span>Trackable hardcopy courier delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
