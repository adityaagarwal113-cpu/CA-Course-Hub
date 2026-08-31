import React from 'react';
import { 
  BellRing, 
  ArrowRight, 
  Calendar, 
  Tag, 
  Sparkles,
  ChevronRight,
  BookOpen
} from 'lucide-react';
import { UpdateItem, PageView } from '../../types';
import { DataService } from '../../services/dataService';

interface LatestUpdatesSectionProps {
  onNavigate: (view: PageView, params?: any) => void;
  heading?: string;
  subtitle?: string;
}

export const LatestUpdatesSection: React.FC<LatestUpdatesSectionProps> = ({
  onNavigate,
  heading = 'Latest Updates & ICAI Announcements',
  subtitle = 'Official exam schedules, batch launches, new syllabus guidance, and platform alerts'
}) => {
  const updates = DataService.getUpdates('PUBLISHED').slice(0, 3);

  if (updates.length === 0) return null;

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case 'Exam Announcements':
        return 'bg-amber-100 text-amber-900 border-amber-200';
      case 'Batch Announcements':
        return 'bg-blue-100 text-blue-900 border-blue-200';
      case 'CA Education Updates':
        return 'bg-emerald-100 text-emerald-900 border-emerald-200';
      case 'Platform Announcements':
        return 'bg-purple-100 text-purple-900 border-purple-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <section id="latest-updates-section" className="py-12 bg-slate-50/70 border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200/80 mb-2">
              <BellRing className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              <span>Real-Time Academic Alerts</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {heading}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600 max-w-2xl">
              {subtitle}
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button
              id="view-all-updates-btn"
              onClick={() => onNavigate('updates')}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-blue-700 bg-white border border-blue-300 rounded-lg hover:bg-blue-50 transition shadow-xs group"
            >
              <span>View All Updates</span>
              <ArrowRight className="w-4 h-4 text-blue-600 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Updates Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {updates.map((item, idx) => (
            <article 
              key={item.id}
              id={`update-card-${item.id}`}
              onClick={() => onNavigate('updates', { slug: item.slug })}
              className="bg-white rounded-xl border border-slate-200 shadow-xs hover:shadow-md transition duration-200 flex flex-col overflow-hidden cursor-pointer group"
            >
              {/* Image & Category Pill */}
              <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                {item.imageUrl ? (
                  <img 
                    src={item.imageUrl} 
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-900/10">
                    <BookOpen className="w-12 h-12 text-blue-400" />
                  </div>
                )}
                <div className="absolute top-3 left-3">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getCategoryColor(item.category)}`}>
                    {item.category}
                  </span>
                </div>
                {item.featured && (
                  <div className="absolute top-3 right-3 bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded shadow-xs flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Featured</span>
                  </div>
                )}
              </div>

              {/* Content Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    <span>{new Date(item.publishedDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    <span>•</span>
                    <span>{item.author}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-700 transition line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {item.shortDescription}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex flex-wrap gap-1">
                    {item.tags?.slice(0, 2).map((tag) => (
                      <span key={`${item.id}-tag-${tag}`} className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <span className="text-xs font-bold text-blue-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                    Read More
                    <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
};
