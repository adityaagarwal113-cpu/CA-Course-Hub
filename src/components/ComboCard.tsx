import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  CheckCircle2, 
  Calendar, 
  MonitorPlay, 
  Eye, 
  Clock, 
  ArrowRight, 
  ShoppingCart, 
  Sparkles,
  Heart,
  Scale,
  Check,
  Tag,
  ShieldCheck,
  Share2,
  Bell
} from 'lucide-react';
import { Combo, PageView } from '../types';
import { useCart } from '../context/CartContext';
import { DataService } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { LevelBadge, DiscountBadge, ProductBadge, AvailabilityBadge, BestForPill } from './ui/Badge';
import { Button } from './ui/Button';
import { NotifyMeModal } from './NotifyMeModal';
import { ShareModal } from './ShareModal';

interface ComboCardProps {
  combo: Combo;
  onViewDetails?: (comboId: string) => void;
  onNavigate?: (page: PageView, params?: any) => void;
  onBuyNow?: (combo: Combo) => void;
}

export const ComboCard: React.FC<ComboCardProps> = ({
  combo,
  onViewDetails,
  onNavigate,
  onBuyNow
}) => {
  const { user } = useAuth();
  const { addItem, addCombo } = useCart();
  const [isInCompare, setIsInCompare] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);

  const studentId = user?.uid || 'std_demo_1';
  const isAvailable = !combo.availability || combo.availability === 'Available';
  const isComingSoon = combo.availability === 'Coming Soon';
  const isOutOfStock = combo.availability === 'Out of Stock' || combo.availability === 'Temporarily Unavailable';

  const checkState = () => {
    setIsInCompare(DataService.isInCompare(combo.comboId));
    setIsInWishlist(DataService.isInWishlist(combo.comboId, studentId));
  };

  useEffect(() => {
    checkState();
    const unsub = DataService.subscribeToData?.(checkState);
    return () => {
      if (unsub) unsub();
    };
  }, [combo.comboId, user]);

  const handleCardClick = () => {
    if (onNavigate) {
      onNavigate('combo-details', { comboId: combo.comboId });
    } else if (onViewDetails) {
      onViewDetails(combo.comboId);
    }
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInCompare) {
      DataService.removeFromCompare(combo.comboId);
    } else {
      const added = DataService.addToCompare(combo.comboId);
      if (!added) {
        alert('You can compare a maximum of 4 courses or combos at a time.');
      }
    }
    checkState();
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    DataService.toggleWishlist(combo.comboId, 'combo', studentId);
    checkState();
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const handleNotifyClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsNotifyOpen(true);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock || isComingSoon) {
      setIsNotifyOpen(true);
      return;
    }
    if (addItem) {
      addItem(combo, 'combo', combo.mode, combo.attempt, combo.validity, combo.views);
    } else {
      addCombo(combo);
    }
    setIsAddedToCart(true);
    setTimeout(() => setIsAddedToCart(false), 2000);
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock || isComingSoon) {
      setIsNotifyOpen(true);
      return;
    }
    if (onBuyNow) {
      onBuyNow(combo);
    } else if (onNavigate) {
      onNavigate('checkout', {
        singleItem: combo,
        itemType: 'combo',
        options: {
          mode: combo.mode,
          attempt: combo.attempt,
          validity: combo.validity,
          views: combo.views,
        }
      });
    } else if (onViewDetails) {
      if (addItem) {
        addItem(combo, 'combo', combo.mode, combo.attempt, combo.validity, combo.views);
      } else {
        addCombo(combo);
      }
      onViewDetails(combo.comboId);
    }
  };

  const savings = Math.max(0, combo.mrp - combo.partnerPrice);
  const discountPercent = combo.discountPercentage || Math.round((savings / (combo.mrp || 1)) * 100);

  return (
    <>
      <div 
        onClick={handleCardClick}
        className="group bg-white rounded-2xl border border-zinc-200 hover:border-zinc-900 hover:shadow-xl hover:shadow-zinc-950/5 transition-all duration-300 flex flex-col justify-between overflow-hidden relative cursor-pointer"
      >
        {/* Top Banner Ribbon */}
        <div className="bg-zinc-900 p-5 text-white relative">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <LevelBadge level={combo.level} />
                <span className="bg-zinc-800 text-zinc-200 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border border-zinc-700 flex items-center">
                  <Layers className="w-3 h-3 mr-1 text-amber-400" />
                  MEGA COMBO BUNDLE
                </span>
                {combo.availability && combo.availability !== 'Available' && (
                  <AvailabilityBadge availability={combo.availability} />
                )}
                {combo.badges && combo.badges.map((b) => (
                  <ProductBadge key={`${combo.comboId}-badge-${b}`} badge={b} size="sm" />
                ))}
              </div>

              <h3 className="font-serif text-lg sm:text-xl font-bold text-white leading-snug group-hover:text-zinc-200 transition-colors">
                {combo.comboName}
              </h3>
              <p className="text-xs text-zinc-300 font-medium">
                Faculty Panel: <span className="text-white font-bold">{combo.facultyName}</span>
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={handleShareClick}
                className="p-2 rounded-xl backdrop-blur-md bg-white/15 text-white hover:bg-white/25 transition shadow-xs cursor-pointer"
                title="Share Combo"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleToggleCompare}
                className={`p-2 rounded-xl backdrop-blur-md transition shadow-xs cursor-pointer ${
                  isInCompare
                    ? 'bg-zinc-700 text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
                title={isInCompare ? 'Remove from Compare' : 'Add to Compare'}
              >
                <Scale className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleToggleWishlist}
                className={`p-2 rounded-xl backdrop-blur-md transition shadow-xs cursor-pointer ${
                  isInWishlist
                    ? 'bg-rose-500 text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
                title={isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
              >
                <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-white' : ''}`} />
              </button>
            </div>
          </div>

          {/* Subjects Included Checklist */}
          <div className="mt-4 pt-3 border-t border-zinc-800">
            <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400 block mb-2">
              Includes {combo.subjects?.length || 2} Full Subject Batches:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {combo.subjects?.map((sub) => (
                <span
                  key={`${combo.comboId}-sub-${sub}`}
                  className="bg-zinc-800 text-zinc-200 text-xs font-medium px-2.5 py-1 rounded-lg flex items-center border border-zinc-700"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-400 shrink-0" />
                  <span>{sub}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Body Specs & Pricing */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            {/* Best for Pill if present */}
            {combo.bestFor && combo.bestFor.length > 0 && (
              <BestForPill text={combo.bestFor[0]} />
            )}

            {/* Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-zinc-700 font-medium">
              <div className="bg-zinc-50 p-2 rounded-xl border border-zinc-100 flex items-center space-x-1.5">
                <Calendar className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{combo.attempt}</span>
              </div>
              <div className="bg-zinc-50 p-2 rounded-xl border border-zinc-100 flex items-center space-x-1.5">
                <MonitorPlay className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{combo.mode}</span>
              </div>
              <div className="bg-zinc-50 p-2 rounded-xl border border-zinc-100 flex items-center space-x-1.5">
                <Eye className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{combo.views}</span>
              </div>
              <div className="bg-zinc-50 p-2 rounded-xl border border-zinc-100 flex items-center space-x-1.5">
                <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                <span className="truncate">{combo.validity}</span>
              </div>
            </div>

            {/* Tags */}
            {combo.tags && combo.tags.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {combo.tags.map((tag) => (
                  <span key={`${combo.comboId}-tag-${tag}`} className="text-[10px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Pricing Breakdown Card */}
          <div className="bg-zinc-50 rounded-xl p-4 border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider block">
                Authorized Combo Pricing
              </span>
              <div className="flex items-baseline space-x-2.5 mt-0.5">
                <span className="text-2xl font-bold text-zinc-950 font-sans">
                  ₹{combo.partnerPrice.toLocaleString('en-IN')}
                </span>
                {combo.mrp > combo.partnerPrice && (
                  <span className="text-xs text-zinc-400 line-through font-medium">
                    ₹{combo.mrp.toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              {savings > 0 && (
                <span className="text-xs font-bold text-emerald-700 block mt-0.5">
                  Save ₹{savings.toLocaleString('en-IN')} ({discountPercent}% Discount)
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1.5 text-xs text-zinc-900 font-medium bg-white px-3 py-1.5 rounded-xl border border-zinc-200 self-start sm:self-auto">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Includes Official Hardcopy Books</span>
            </div>
          </div>

          {/* Actions Footer */}
          {isComingSoon || isOutOfStock ? (
            <div className="pt-2 flex items-center gap-2.5">
              <Button
                variant="outline"
                size="md"
                onClick={handleNotifyClick}
                leftIcon={<Bell className="w-4 h-4 text-amber-600" />}
                className="flex-1 text-amber-700 border-amber-300 bg-amber-50/50 hover:bg-amber-100"
              >
                Notify When Live
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleCardClick}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="flex-1"
              >
                View Combo
              </Button>
            </div>
          ) : (
            <div className="pt-2 flex items-center gap-2.5">
              <Button
                variant="secondary"
                size="md"
                onClick={handleAddToCart}
                leftIcon={
                  isAddedToCart ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <ShoppingCart className="w-4 h-4" />
                  )
                }
                className={`flex-1 ${isAddedToCart ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : ''}`}
              >
                {isAddedToCart ? 'Added to Cart' : 'Add to Cart'}
              </Button>

              <Button
                variant="primary"
                size="md"
                onClick={handleBuyNow}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="flex-1"
              >
                Buy Combo
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <NotifyMeModal
        product={combo}
        isOpen={isNotifyOpen}
        onClose={() => setIsNotifyOpen(false)}
        defaultEmail={user?.email || ''}
      />
      <ShareModal
        product={combo}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </>
  );
};

