import React, { useState } from 'react';
import { 
  BookOpen, 
  Clock, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Layers, 
  ChevronRight,
  GraduationCap
} from 'lucide-react';
import { ResourceArticle, PageView, CALevel } from '../../types';
import { DataService } from '../../services/dataService';

interface ResourcesSectionProps {
  onNavigate: (view: PageView, params?: any) => void;
  heading?: string;
  subtitle?: string;
}

export const ResourcesSection: React.FC<ResourcesSectionProps> = ({
  onNavigate,
  heading = 'CA Resources & Faculty Comparison Guides',
  subtitle = 'In-depth study roadmaps, faculty evaluation frameworks, and high-yield scoring guides.'
}) => {
  const [selectedLevel, setSelectedLevel] = useState<CALevel | 'All'>('All');
  const articles = DataService.getResources(undefined, selectedLevel, 'PUBLISHED').slice(0, 3);

  const levels: (CALevel | 'All')[] = ['All', 'CA Final', 'CA Intermediate', 'CA Foundation'];

  return (
    <section id="resources-section" className="py-14 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header & Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-slate-100">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 mb-2">
              <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
              <span>Free Academic Knowledge Hub</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {heading}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-slate-600 max-w-2xl">
              {subtitle}
            </p>
          </div>

          <div className="mt-4 md:mt-0 flex items-center gap-3">
            {/* Level selector */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
              {levels.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1.5 rounded-md transition ${
                    selectedLevel === lvl
                      ? 'bg-white text-slate-900 shadow-xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>

            <button
              id="view-all-resources-btn"
              onClick={() => onNavigate('resources', { level: selectedLevel })}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition shadow-xs group"
            >
              <span>Explore All</span>
              <ArrowRight className="w-4 h-4 text-emerald-600 transition-transform group-hover:translate-x-1" />
            </button>
          </div>
        </div>

        {/* Resources Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {articles.map((item) => (
            <article
              key={item.id}
              id={`resource-card-${item.id}`}
              onClick={() => onNavigate('resources', { slug: item.slug })}
              className="bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition duration-200 flex flex-col overflow-hidden cursor-pointer group hover:border-emerald-300"
            >
              <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-emerald-950/10">
                    <BookOpen className="w-12 h-12 text-emerald-400" />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="bg-slate-900/80 text-white text-xs font-semibold px-2.5 py-0.5 rounded backdrop-blur-xs">
                    {item.category}
                  </span>
                  {item.level && item.level !== 'All' && (
                    <span className="bg-emerald-600 text-white text-xs font-bold px-2 py-0.5 rounded shadow-xs">
                      {item.level}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>{item.readTimeMinutes || 5} min read</span>
                    <span>•</span>
                    <span>{item.author}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-emerald-700 transition line-clamp-2 leading-snug">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">
                    Updated {new Date(item.publishedDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                    Read Guide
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
