import React, { useState } from 'react';
import { 
  Star, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Sparkles, 
  Award, 
  ShieldCheck, 
  Filter,
  Eye
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { Testimonial, PageView } from '../../types';

interface AdminReviewsModerationProps {
  onNavigate: (view: PageView, params?: any) => void;
}

export const AdminReviewsModeration: React.FC<AdminReviewsModerationProps> = ({ onNavigate }) => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(() => DataService.getTestimonials());
  const [filter, setFilter] = useState<'ALL' | 'FEATURED' | 'VERIFIED'>('ALL');

  const handleToggleFeatured = (item: Testimonial) => {
    const updated = { ...item, featured: !item.featured };
    DataService.saveTestimonials(testimonials.map(t => t.id === item.id ? updated : t));
    setTestimonials(DataService.getTestimonials());
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this student review permanently?')) {
      const updated = testimonials.filter(t => t.id !== id);
      DataService.saveTestimonials(updated);
      setTestimonials(updated);
    }
  };

  let filtered = testimonials;
  if (filter === 'FEATURED') filtered = filtered.filter(t => t.featured);
  if (filter === 'VERIFIED') filtered = filtered.filter(t => t.verifiedPurchase);

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 mb-1">
            <Star className="w-3.5 h-3.5" />
            <span>Student Trust & Reviews</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Student Reviews & Testimonials Moderation
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit verified student feedback, approve testimonials, and select ranker quotes for the homepage showcase.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-bold">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-md transition ${filter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            All ({testimonials.length})
          </button>
          <button
            onClick={() => setFilter('FEATURED')}
            className={`px-3 py-1.5 rounded-md transition ${filter === 'FEATURED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            Homepage Featured ({testimonials.filter(t => t.featured).length})
          </button>
          <button
            onClick={() => setFilter('VERIFIED')}
            className={`px-3 py-1.5 rounded-md transition ${filter === 'VERIFIED' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
          >
            Verified Purchases
          </button>
        </div>
      </div>

      {/* Grid of Reviews */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((t) => (
          <div
            key={t.id}
            id={`admin-review-card-${t.id}`}
            className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((starNum) => (
                    <Star
                      key={`${t.id}-star-${starNum}`}
                      className={`w-3.5 h-3.5 ${
                        starNum <= t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                      }`}
                    />
                  ))}
                </div>
                {t.rank && (
                  <span className="text-[11px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-600" />
                    {t.rank}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-700 italic leading-relaxed mb-4">
                "{t.comment}"
              </p>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">{t.studentName}</div>
                  <div className="text-[11px] text-slate-500">{t.courseName}</div>
                </div>
                {t.verifiedPurchase && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <button
                  onClick={() => handleToggleFeatured(t)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
                    t.featured
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{t.featured ? 'Featured on Home' : 'Show on Home'}</span>
                </button>

                <button
                  onClick={() => handleDelete(t.id)}
                  className="p-1 text-rose-500 hover:text-rose-700"
                  title="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
