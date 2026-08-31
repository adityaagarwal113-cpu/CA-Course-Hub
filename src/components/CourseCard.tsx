import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  MonitorPlay, 
  Eye, 
  Clock, 
  Sparkles, 
  ShoppingCart, 
  ArrowRight, 
  BookOpen, 
  Heart, 
  Scale, 
  Star,
  Zap,
  Check,
  ShieldCheck,
  Tag,
  CheckCircle2,
  Share2,
  Bell,
  TrendingDown
} from 'lucide-react';
import { Course, PageView } from '../types';
import { useCart } from '../context/CartContext';
import { DataService } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { LevelBadge, DiscountBadge, ProductBadge, AvailabilityBadge, BestForPill } from './ui/Badge';
import { Button } from './ui/Button';
import { NotifyMeModal } from './NotifyMeModal';
import { ShareModal } from './ShareModal';

interface CourseCardProps {
  course: Course;
  onViewDetails?: (courseId: string) => void;
  onNavigate?: (page: PageView, params?: any) => void;
  onBuyNow?: (course: Course) => void;
  compact?: boolean;
}

export const CourseCard: React.FC<CourseCardProps> = ({
  course,
  onViewDetails,
  onNavigate,
  onBuyNow,
  compact = false,
}) => {
  const { user } = useAuth();
  const { addItem, addCourse } = useCart();
  const [isInCompare, setIsInCompare] = useState(false);
  const [isInWishlist, setIsInWishlist] = useState(false);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [isNotifyOpen, setIsNotifyOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [priceDropInfo, setPriceDropInfo] = useState<{ dropped: boolean; previousPrice?: number; dropPercent?: number }>({ dropped: false });

  const studentId = user?.uid || 'std_demo_1';
  const isAvailable = !course.availability || course.availability === 'Available';
  const isComingSoon = course.availability === 'Coming Soon';
  const isOutOfStock = course.availability === 'Out of Stock' || course.availability === 'Temporarily Unavailable';

  const checkState = () => {
    setIsInCompare(DataService.isInCompare(course.courseId));
    setIsInWishlist(DataService.isInWishlist(course.courseId, studentId));
    setPriceDropInfo(DataService.getPriceDropInfo(course.courseId));
  };

  useEffect(() => {
    checkState();
    const unsub = DataService.subscribeToData?.(checkState);
    return () => {
      if (unsub) unsub();
    };
  }, [course.courseId, user]);

  const handleCardClick = () => {
    if (onNavigate) {
      onNavigate('course-details', { courseId: course.courseId });
    } else if (onViewDetails) {
      onViewDetails(course.courseId);
    }
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isInCompare) {
      DataService.removeFromCompare(course.courseId);
    } else {
      const added = DataService.addToCompare(course.courseId);
      if (!added) {
        alert('You can compare a maximum of 4 courses at a time.');
      }
    }
    checkState();
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    DataService.toggleWishlist(course.courseId, 'course', studentId);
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
      addItem(course, 'course', course.mode, course.attempt, course.validity, course.views);
    } else {
      addCourse(course);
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
      onBuyNow(course);
    } else if (onNavigate) {
      onNavigate('checkout', {
        singleItem: course,
        itemType: 'course',
        options: {
          mode: course.mode,
          attempt: course.attempt,
          validity: course.validity,
          views: course.views,
        },
      });
    } else if (onViewDetails) {
      if (addItem) {
        addItem(course, 'course', course.mode, course.attempt, course.validity, course.views);
      } else {
        addCourse(course);
      }
      onViewDetails(course.courseId);
    }
  };

  const savings = Math.max(0, course.mrp - course.partnerPrice);

  return (
    <>
      <div
        onClick={handleCardClick}
        className="group bg-white rounded-2xl border border-zinc-200/90 hover:border-zinc-900 hover:shadow-xl hover:shadow-zinc-950/5 transition-all duration-300 flex flex-col justify-between overflow-hidden cursor-pointer relative"
      >
        {/* Top Banner / Image & Badges */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-100">
          <img
            src={course.imageUrl}
            alt={course.courseName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/85 via-zinc-950/20 to-transparent" />

          {/* Top Badges (Level + Custom Badges + Availability + Price Drop) */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10 max-w-[70%]">
            <LevelBadge level={course.level} />
            {course.availability && course.availability !== 'Available' && (
              <AvailabilityBadge availability={course.availability} />
            )}
            {priceDropInfo.dropped && (
              <span className="bg-rose-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs flex items-center">
                <TrendingDown className="w-3 h-3 mr-1" />
                PRICE DROP
              </span>
            )}
            {course.badges && course.badges.map((b) => (
              <ProductBadge key={`${course.courseId}-badge-${b}`} badge={b} size="sm" />
            ))}
            {course.featured && !course.badges?.length && (
              <span className="bg-amber-400 text-zinc-950 font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md shadow-xs flex items-center">
                <Sparkles className="w-3 h-3 mr-1" />
                FEATURED
              </span>
            )}
          </div>

          {/* Floating Quick Actions (Wishlist, Compare & Share) */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
            <button
              onClick={handleShareClick}
              className="p-2 rounded-xl backdrop-blur-md bg-white/85 text-zinc-700 hover:bg-white hover:text-zinc-950 transition-all shadow-xs cursor-pointer"
              title="Share Course"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleToggleCompare}
              className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-xs cursor-pointer ${
                isInCompare
                  ? 'bg-zinc-900 text-white shadow-zinc-900/30'
                  : 'bg-white/85 text-zinc-700 hover:bg-white hover:text-zinc-950'
              }`}
              title={isInCompare ? 'Remove from Compare' : 'Add to Compare'}
            >
              <Scale className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-xs cursor-pointer ${
                isInWishlist
                  ? 'bg-rose-500 text-white shadow-rose-500/30'
                  : 'bg-white/85 text-zinc-700 hover:bg-white hover:text-rose-600'
              }`}
              title={isInWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <Heart className={`w-3.5 h-3.5 ${isInWishlist ? 'fill-white' : ''}`} />
            </button>
          </div>

          {/* Bottom Banner Content */}
          <div className="absolute bottom-2.5 left-3 right-3 text-white flex items-center justify-between">
            <span className="text-[11px] font-bold text-zinc-200 uppercase tracking-wider flex items-center truncate mr-2">
              <BookOpen className="w-3.5 h-3.5 mr-1.5 text-zinc-300 shrink-0" />
              <span className="truncate">{course.subject}</span>
            </span>
            <DiscountBadge discountPercentage={course.discountPercentage} />
          </div>
        </div>

        {/* Main Details Body */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2.5">
            {/* Faculty Header */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-500 font-medium truncate">
                Mentor: <strong className="text-zinc-900 font-bold">{course.facultyName}</strong>
              </span>
              <div className="flex items-center space-x-1 text-amber-500 font-bold shrink-0 ml-2">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{(course.averageRating || 4.8).toFixed(1)}</span>
                <span className="text-zinc-400 text-[10px]">({course.reviewsCount || 48})</span>
              </div>
            </div>

            {/* Course Name */}
            <h3 className="font-serif text-base font-bold text-zinc-900 line-clamp-2 group-hover:text-zinc-700 transition-colors leading-snug">
              {course.courseName}
            </h3>

            {/* "Best For" highlight if present */}
            {course.bestFor && course.bestFor.length > 0 && (
              <div className="pt-0.5">
                <BestForPill text={course.bestFor[0]} />
              </div>
            )}

            {/* Quick Spec Pills */}
            <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px] text-zinc-600 font-medium">
              <span className="bg-zinc-50 px-2 py-1 rounded-lg border border-zinc-100 flex items-center truncate">
                <Calendar className="w-3 h-3 mr-1 text-zinc-400 shrink-0" />
                <span className="truncate">{course.attempt}</span>
              </span>
              <span className="bg-zinc-50 px-2 py-1 rounded-lg border border-zinc-100 flex items-center truncate">
                <MonitorPlay className="w-3 h-3 mr-1 text-zinc-400 shrink-0" />
                <span className="truncate">{course.mode}</span>
              </span>
              <span className="bg-zinc-50 px-2 py-1 rounded-lg border border-zinc-100 flex items-center truncate">
                <Eye className="w-3 h-3 mr-1 text-zinc-400 shrink-0" />
                <span className="truncate">{course.views}</span>
              </span>
              <span className="bg-zinc-50 px-2 py-1 rounded-lg border border-zinc-100 flex items-center truncate">
                <Clock className="w-3 h-3 mr-1 text-zinc-400 shrink-0" />
                <span className="truncate">{course.validity}</span>
              </span>
            </div>

            {/* Tags */}
            {course.tags && course.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
                {course.tags.slice(0, 3).map((tag) => (
                  <span key={`${course.courseId}-tag-${tag}`} className="text-[10px] bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-full font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Pricing & Footer Actions */}
          <div className="pt-3 border-t border-zinc-100 space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="flex items-baseline space-x-2">
                  <span className="text-xl font-extrabold text-zinc-900 font-sans tracking-tight">
                    ₹{course.partnerPrice.toLocaleString('en-IN')}
                  </span>
                  {course.mrp > course.partnerPrice && (
                    <span className="text-xs text-zinc-400 line-through font-medium">
                      ₹{course.mrp.toLocaleString('en-IN')}
                    </span>
                  )}
                </div>
                {savings > 0 && (
                  <span className="text-[10px] font-bold text-emerald-700 block">
                    Save ₹{savings.toLocaleString('en-IN')} with partner price
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold text-zinc-400 flex items-center">
                <ShieldCheck className="w-3 h-3 mr-0.5 text-zinc-600" />
                Official Serial Key
              </span>
            </div>

            {/* Action Buttons */}
            {isComingSoon || isOutOfStock ? (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleNotifyClick}
                  leftIcon={<Bell className="w-3.5 h-3.5 text-amber-600" />}
                  className="w-full text-amber-700 border-amber-300 bg-amber-50/50 hover:bg-amber-100"
                >
                  Notify Me
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleCardClick}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  View Details
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleAddToCart}
                  leftIcon={
                    isAddedToCart ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <ShoppingCart className="w-3.5 h-3.5" />
                    )
                  }
                  className={isAddedToCart ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : ''}
                >
                  {isAddedToCart ? 'Added' : 'Add Cart'}
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleBuyNow}
                  rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                >
                  Buy Now
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      <NotifyMeModal
        product={course}
        isOpen={isNotifyOpen}
        onClose={() => setIsNotifyOpen(false)}
        defaultEmail={user?.email || ''}
      />
      <ShareModal
        product={course}
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
      />
    </>
  );
};


