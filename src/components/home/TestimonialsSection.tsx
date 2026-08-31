import React from 'react';
import { 
  Star, 
  CheckCircle2, 
  Quote, 
  Sparkles, 
  Award,
  ArrowRight
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { PageView } from '../../types';

interface TestimonialsSectionProps {
  onNavigate?: (view: PageView, params?: any) => void;
  heading?: string;
  subtitle?: string;
}

export const TestimonialsSection: React.FC<TestimonialsSectionProps> = ({
  onNavigate,
  heading = 'What CA Rankers & Students Say',
  subtitle = 'Authentic feedback and exam results from verified course buyers across India.'
}) => {
  const testimonials = DataService.getTestimonials(true);

  return (
    <section id="testimonials-section" className="py-16 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Verified Student Reviews</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {subtitle}
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t) => (
            <div
              key={t.id}
              id={`testimonial-card-${t.id}`}
              className="bg-slate-50/70 border border-slate-200/90 rounded-xl p-6 flex flex-col justify-between hover:shadow-md transition duration-200 relative group hover:bg-white"
            >
              <div>
                {/* Rating stars & Quote icon */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starNum) => (
                      <Star
                        key={`${t.id}-star-${starNum}`}
                        className={`w-4 h-4 ${
                          starNum <= t.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                        }`}
                      />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-slate-300 group-hover:text-blue-400 transition" />
                </div>

                {/* Comment */}
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic mb-4">
                  "{t.comment}"
                </p>
              </div>

              {/* Author & Course info */}
              <div className="pt-4 border-t border-slate-200/80">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">
                    {t.studentName}
                  </span>
                  {t.rank && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-black bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full">
                      <Award className="w-3 h-3 text-amber-600" />
                      {t.rank}
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  {t.role || 'CA Student'}
                </div>

                <div className="mt-2 text-[11px] text-blue-700 font-medium truncate">
                  {t.courseName}
                </div>

                {t.verifiedPurchase && (
                  <div className="mt-2 flex items-center gap-1 text-[11px] text-emerald-700 font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified Course Enrollment</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
