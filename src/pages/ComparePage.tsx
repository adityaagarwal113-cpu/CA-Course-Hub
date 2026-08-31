import React, { useState, useEffect } from 'react';
import { PageView, Course, Combo } from '../types';
import { DataService } from '../services/dataService';
import { useCart } from '../context/CartContext';
import { 
  Scale, 
  Trash2, 
  ShoppingCart, 
  Zap, 
  Check, 
  X, 
  ArrowRight, 
  Layers, 
  User, 
  Building2, 
  BookOpen, 
  Calendar, 
  Clock, 
  Eye, 
  FileText, 
  ShieldCheck,
  Plus
} from 'lucide-react';

interface ComparePageProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const ComparePage: React.FC<ComparePageProps> = ({ onNavigate }) => {
  const [comparedData, setComparedData] = useState<{ courses: Course[]; combos: Combo[] }>({ courses: [], combos: [] });
  const { addItem } = useCart();
  const [addedIds, setAddedIds] = useState<string[]>([]);

  const loadData = () => {
    setComparedData(DataService.getComparedProducts());
  };

  useEffect(() => {
    loadData();
    const unsub = DataService.subscribeToData?.(loadData);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const allItems: { item: Course | Combo; type: 'course' | 'combo' }[] = [
    ...comparedData.courses.map(c => ({ item: c, type: 'course' as const })),
    ...comparedData.combos.map(cmb => ({ item: cmb, type: 'combo' as const })),
  ];

  const handleRemove = (id: string) => {
    DataService.removeFromCompare(id);
    loadData();
  };

  const handleClearAll = () => {
    DataService.clearCompare();
    loadData();
  };

  const handleAddToCart = (entry: { item: Course | Combo; type: 'course' | 'combo' }) => {
    const id = entry.type === 'course' ? (entry.item as Course).courseId : (entry.item as Combo).comboId;
    addItem(
      entry.item,
      entry.type,
      entry.item.mode,
      entry.item.attempt,
      entry.item.validity,
      entry.item.views
    );
    setAddedIds(prev => [...prev, id]);
    setTimeout(() => {
      setAddedIds(prev => prev.filter(x => x !== id));
    }, 2000);
  };

  const handleBuyNow = (entry: { item: Course | Combo; type: 'course' | 'combo' }) => {
    onNavigate('checkout', {
      singleItem: entry.item,
      itemType: entry.type,
      options: {
        mode: entry.item.mode,
        attempt: entry.item.attempt,
        validity: entry.item.validity,
        views: entry.item.views,
      }
    });
  };

  if (allItems.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-16 text-center">
        <div className="w-20 h-20 bg-indigo-50 border border-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6 text-indigo-600 shadow-sm">
          <Scale className="w-10 h-10" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-3 tracking-tight">Course Comparison</h1>
        <p className="text-slate-600 max-w-md mx-auto mb-8 text-base">
          You haven't selected any courses to compare yet. Add up to 4 courses or combos from the catalog to compare faculties, validity, views, and pricing side-by-side.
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
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
              <Scale className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                Compare Courses ({allItems.length}/4)
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                Analyze syllabus coverage, mentor faculties, validity terms, views, and partner pricing side-by-side.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {allItems.length < 4 && (
            <button
              onClick={() => onNavigate('all-courses')}
              className="px-4 py-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-medium rounded-lg text-sm transition flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Add More
            </button>
          )}
          <button
            onClick={handleClearAll}
            className="px-4 py-2 text-rose-600 hover:bg-rose-50 border border-rose-200 font-medium rounded-lg text-sm transition flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" /> Clear All
          </button>
        </div>
      </div>

      {/* Comparison Grid Table (Responsive Horizontal Scroll) */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200">
              <th className="p-4 w-48 font-semibold text-slate-700 uppercase tracking-wider text-xs bg-slate-100/70 sticky left-0 z-10 backdrop-blur">
                Attribute
              </th>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                const title = type === 'course' ? (item as Course).courseName : (item as Combo).comboName;
                const isAdded = addedIds.includes(id);

                return (
                  <th key={id} className="p-5 w-72 min-w-[260px] border-l border-slate-200 align-top">
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <span className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        type === 'combo' ? 'bg-amber-100 text-amber-800' : 'bg-indigo-100 text-indigo-800'
                      }`}>
                        {type === 'combo' ? 'Combo Bundle' : (item as Course).courseType || 'Regular Course'}
                      </span>
                      <button
                        onClick={() => handleRemove(id)}
                        className="text-slate-400 hover:text-rose-600 p-1 hover:bg-rose-50 rounded transition"
                        title="Remove from comparison"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="h-28 w-full rounded-xl overflow-hidden mb-3 bg-slate-100 border border-slate-200">
                      <img
                        src={item.imageUrl}
                        alt={title}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    <h3 className="font-bold text-slate-900 text-sm line-clamp-2 mb-2 leading-snug">
                      {title}
                    </h3>

                    {/* Price Block */}
                    <div className="mb-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-xl font-extrabold text-indigo-700">
                          ₹{item.partnerPrice.toLocaleString('en-IN')}
                        </span>
                        <span className="text-xs text-slate-400 line-through">
                          ₹{item.mrp.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <span className="inline-block text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 mt-1">
                        Save ₹{item.discountAmount.toLocaleString('en-IN')} ({item.discountPercentage}% OFF)
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleBuyNow({ item, type })}
                        className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Zap className="w-3.5 h-3.5" /> Buy Now
                      </button>
                      <button
                        onClick={() => handleAddToCart({ item, type })}
                        className={`w-full py-2 border font-semibold rounded-lg text-xs transition flex items-center justify-center gap-1.5 ${
                          isAdded 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300' 
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-300'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" /> Added to Cart
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3.5 h-3.5 text-slate-500" /> Add to Cart
                          </>
                        )}
                      </button>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {/* Level */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                CA Curriculum Level
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-lvl`} className="p-4 border-l border-slate-200 font-medium text-slate-900">
                    <span className="px-2.5 py-1 bg-slate-100 rounded-md text-xs font-semibold text-slate-800">
                      {item.level}
                    </span>
                  </td>
                );
              })}
            </tr>

            {/* Faculty */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Faculty Mentor(s)
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-fac`} className="p-4 border-l border-slate-200 font-semibold text-slate-900">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-indigo-500 shrink-0" />
                      <span>{item.facultyName}</span>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Provider */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Authorized Provider
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-prov`} className="p-4 border-l border-slate-200 text-slate-700">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>{item.providerName || 'Authorized Partner'}</span>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Subject(s) */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Subject Coverage
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-sub`} className="p-4 border-l border-slate-200 text-slate-800 font-medium">
                    {type === 'course' 
                      ? (item as Course).subject 
                      : (item as Combo).subjects?.join(', ') || 'Multi-Subject Combo'}
                  </td>
                );
              })}
            </tr>

            {/* Target Exam Attempt */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Exam Attempt Target
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-att`} className="p-4 border-l border-slate-200 text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>{item.attempt}</span>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Delivery Mode */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Lecture Mode
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-mod`} className="p-4 border-l border-slate-200 text-slate-800">
                    <span className="font-medium text-slate-900">{item.mode}</span>
                  </td>
                );
              })}
            </tr>

            {/* Validity Duration */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Validity Access
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-val`} className="p-4 border-l border-slate-200 text-slate-800 font-semibold">
                    <div className="flex items-center gap-1.5 text-indigo-700">
                      <Clock className="w-4 h-4" />
                      <span>{item.validity}</span>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Views Allowed */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Playback Views
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-viw`} className="p-4 border-l border-slate-200 text-slate-800">
                    <div className="flex items-center gap-1.5">
                      <Eye className="w-4 h-4 text-emerald-600" />
                      <span>{item.views}</span>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Study Material / Books */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Books & Notes Included
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-bks`} className="p-4 border-l border-slate-200 text-slate-700 text-xs">
                    <div className="flex items-start gap-1.5">
                      <FileText className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      <span>{item.booksIncluded || 'Hardcopy Textbooks & Revision Compilers Included'}</span>
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Language */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Delivery Language
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-lng`} className="p-4 border-l border-slate-200 text-slate-700">
                    {item.language || 'Hinglish (Hindi + English)'}
                  </td>
                );
              })}
            </tr>

            {/* Direct Details Link */}
            <tr>
              <td className="p-4 font-semibold text-slate-700 bg-slate-50/50 sticky left-0 z-10">
                Full Details
              </td>
              {allItems.map(({ item, type }) => {
                const id = type === 'course' ? (item as Course).courseId : (item as Combo).comboId;
                return (
                  <td key={`${id}-dtl`} className="p-4 border-l border-slate-200">
                    <button
                      onClick={() => {
                        if (type === 'course') {
                          onNavigate('course-details', { courseId: id });
                        } else {
                          onNavigate('combos');
                        }
                      }}
                      className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                    >
                      View Full Details <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Reassurance Footer */}
      <div className="mt-8 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>All courses are 100% genuine and authorized directly by partner faculty institutes.</span>
        </div>
        <button
          onClick={() => onNavigate('all-courses')}
          className="text-indigo-600 hover:underline font-semibold"
        >
          Need guidance? Explore all CA courses →
        </button>
      </div>
    </div>
  );
};
