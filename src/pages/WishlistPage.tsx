import React, { useState, useEffect } from 'react';
import { PageView, Course, Combo } from '../types';
import { DataService } from '../services/dataService';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { 
  Heart, 
  Trash2, 
  ShoppingCart, 
  Zap, 
  BookOpen, 
  Layers, 
  User, 
  Clock, 
  Eye, 
  ArrowRight,
  Check
} from 'lucide-react';

interface WishlistPageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const { addItem } = useCart();
  const [wishlistItems, setWishlistItems] = useState<{ courses: Course[]; combos: Combo[] }>({ courses: [], combos: [] });
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const loadData迷 = () => {
    const studentId = user?.uid || 'std_demo_1';
    setWishlistItems(DataService.getWishlistDetails(studentId));
  };

  useEffect(() => {
    loadData迷();
    const unsub = DataService.subscribeToData?.(loadData迷);
    return () => {
      if (unsub) unsub();
    };
  }, [user]);

  const handleRemove = (productId: string) => {
    const studentId拼 = user?.uid || 'std_demo_1';
    DataService.removeFromWishlist(productId, studentId拼);
    loadData迷();
  };

  const handleAddToCart = (item: Course | Combo, type: 'course' | 'combo') => {
    const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
    addItem(
      item,
      type,
      item.mode,
      item.attempt,
      item.validity,
      item.views
    );
    setAddedIds(prev => [...prev, id]);
    setTimeout(() => {
      setAddedIds(prev => prev.filter(x => x !== id));
    }, 2000);
  };

  const handleBuyNow = (item: Course | Combo, type: 'course' | 'combo') => {
    onNavigate('checkout', {
      singleItem: item,
      itemType: type,
      options: {
        mode: item.mode,
        attempt: item.attempt,
        validity: item.validity,
        views: item.views,
      }
    });
  };

  const totalCount = wishlistItems.courses.length + wishlistItems.combos.length;

  if (totalCount === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-rose-50 border border-rose-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-500 shadow-sm">
          <Heart className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Your Wishlist is Empty</h1>
        <p className="text-slate-600 max-w-md mx-auto mb-8 text-base">
          Save courses and combos to your wishlist while browsing to track price changes, discounts, and plan your study preparations.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => onNavigate('all-courses')}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shadow-sm transition flex items-center gap-2"
          >
            <BookOpen className="w-4 h-4" /> Browse All Courses
          </button>
          <button
            onClick={() => onNavigate('combos')}
            className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-300 rounded-xl shadow-sm transition flex items-center gap-2"
          >
            <Layers className="w-4 h-4" /> Explore Combos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <span className="p-2.5 bg-rose-50 text-rose-500 rounded-xl border border-rose-100">
            <Heart className="w-6 h-6 fill-rose-500" />
          </span>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              My Saved Courses ({totalCount})
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">
              Keep track of dream faculty batches and get ready for your upcoming exam attempt.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('all-courses')}
          className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium rounded-lg text-sm transition self-start sm:self-auto flex items-center gap-1.5"
        >
          <BookOpen className="w-4 h-4" /> Continue Browsing
        </button>
      </div>

      {/* Grid of Wishlisted Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Individual Courses */}
        {wishlistItems.courses.map(course => {
          const isAdded = addedIds.includes(course.courseId);
          return (
            <div
              key={course.courseId}
              className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden group"
            >
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img
                  src={course.imageUrl}
                  alt={course.courseName}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={() => handleRemove(course.courseId)}
                  className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-full shadow transition"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 bg-slate-900/80 backdrop-blur text-white text-[11px] font-semibold rounded-lg">
                    {course.level}
                  </span>
                  <span className="px-2.5 py-1 bg-indigo-600/90 backdrop-blur text-white text-[11px] font-semibold rounded-lg">
                    {course.courseType || 'Regular'}
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-indigo-700 font-semibold mb-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{course.facultyName}</span>
                  </div>

                  <h3
                    onClick={() => onNavigate('course-details', { courseId: course.courseId })}
                    className="font-bold text-slate-900 text-base line-clamp-2 hover:text-indigo-600 cursor-pointer transition leading-snug mb-3"
                  >
                    {course.courseName}
                  </h3>

                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl mb-4 border border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{course.validity}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-slate-400" />
                      <span>{course.views}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-4">
                    <div>
                      <span className="text-xl font-extrabold text-slate-900">
                        ₹{course.partnerPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-400 line-through ml-2">
                        ₹{course.mrp.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {course.discountPercentage}% OFF
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleBuyNow(course, 'course')}
                      className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Zap className="w-3.5 h-3.5" /> Buy Now
                    </button>
                    <button
                      onClick={() => handleAddToCart(course, 'course')}
                      className={`py-2.5 border font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 ${
                        isAdded 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> In Cart
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5 text-slate-500" /> Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Combos */}
        {wishlistItems.combos.map(combo => {
          const isAdded = addedIds.includes(combo.comboId);
          return (
            <div
              key={combo.comboId}
              className="bg-white rounded-2xl border border-amber-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden group"
            >
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img
                  src={combo.imageUrl}
                  alt={combo.comboName}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  referrerPolicy="no-referrer"
                />
                <button
                  onClick={() => handleRemove(combo.comboId)}
                  className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur hover:bg-rose-50 text-slate-500 hover:text-rose-600 rounded-full shadow transition"
                  title="Remove from wishlist"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-3 flex gap-2">
                  <span className="px-2.5 py-1 bg-amber-600 text-white text-[11px] font-bold rounded-lg uppercase tracking-wider">
                    Combo Package
                  </span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-amber-800 font-semibold mb-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>{combo.facultyName}</span>
                  </div>

                  <h3
                    onClick={() => onNavigate('combos')}
                    className="font-bold text-slate-900 text-base line-clamp-2 hover:text-indigo-600 cursor-pointer transition leading-snug mb-3"
                  >
                    {combo.comboName}
                  </h3>

                  <div className="text-xs text-slate-600 bg-amber-50/50 p-2.5 rounded-xl mb-4 border border-amber-100">
                    <span className="font-semibold text-amber-900 block mb-1">Included Subjects:</span>
                    <span className="line-clamp-2">{combo.subjects?.join(' + ') || 'Complete Group Bundle'}</span>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between mb-4">
                    <div>
                      <span className="text-xl font-extrabold text-slate-900">
                        ₹{combo.partnerPrice.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-400 line-through ml-2">
                        ₹{combo.mrp.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      Save ₹{combo.discountAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleBuyNow(combo, 'combo')}
                      className="py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                    >
                      <Zap className="w-3.5 h-3.5" /> Buy Now
                    </button>
                    <button
                      onClick={() => handleAddToCart(combo, 'combo')}
                      className={`py-2.5 border font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 ${
                        isAdded 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> In Cart
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-3.5 h-3.5 text-slate-500" /> Add to Cart
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
