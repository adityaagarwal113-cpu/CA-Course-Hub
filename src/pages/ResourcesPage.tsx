import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Clock, 
  Calendar, 
  Search, 
  Filter, 
  GraduationCap, 
  ArrowLeft, 
  Share2, 
  ChevronRight,
  Layers,
  Sparkles,
  CheckCircle2,
  Bookmark
} from 'lucide-react';
import { ResourceArticle, ResourceCategory, CALevel, PageView } from '../types';
import { DataService } from '../services/dataService';

interface ResourcesPageProps {
  onNavigate: (view: PageView, params?: any) => void;
  slug?: string;
  level?: CALevel | 'All';
}

export const ResourcesPage: React.FC<ResourcesPageProps> = ({ onNavigate, slug, level = 'All' }) => {
  const [selectedLevel, setSelectedLevel] = useState<CALevel | 'All'>(level);
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | undefined>(slug);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveSlug(slug);
    if (level) setSelectedLevel(level);
    window.scrollTo(0, 0);
  }, [slug, level]);

  const allArticles = DataService.getResources(undefined, undefined, 'PUBLISHED');

  const categories: (ResourceCategory | 'All')[] = [
    'All',
    'Faculty Comparison',
    'Study Guides',
    'Buying Guides',
    'Attempt Preparation',
    'CA Planning'
  ];

  const levels: (CALevel | 'All')[] = ['All', 'CA Final', 'CA Intermediate', 'CA Foundation'];

  // Detail reader view if slug is selected
  if (activeSlug) {
    const article = DataService.getResourceBySlug(activeSlug);
    const relatedArticles = allArticles.filter(a => a.slug !== activeSlug).slice(0, 3);

    if (!article) {
      return (
        <div className="min-h-screen bg-slate-50 py-16 px-4">
          <div className="max-w-3xl mx-auto text-center bg-white p-10 rounded-2xl border border-slate-200 shadow-sm">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Guide Not Found</h2>
            <p className="text-slate-600 mb-6 text-sm">The resource guide you are looking for may have been updated or moved.</p>
            <button
              onClick={() => { setActiveSlug(undefined); onNavigate('resources'); }}
              className="px-5 py-2.5 bg-emerald-700 text-white font-bold rounded-lg text-sm hover:bg-emerald-800 transition inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Resources Hub</span>
            </button>
          </div>
        </div>
      );
    }

    const handleShare = () => {
      if (navigator.share) {
        navigator.share({
          title: article.title,
          text: article.summary,
          url: window.location.href
        }).catch(() => {});
      } else {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    };

    return (
      <div className="min-h-screen bg-slate-50 py-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Top navigation */}
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => { setActiveSlug(undefined); onNavigate('resources'); }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-emerald-700 transition group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to CA Resources</span>
            </button>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-2xs"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{copied ? 'Link Copied!' : 'Share Guide'}</span>
            </button>
          </div>

          {/* Guide Article Card */}
          <article className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
            {article.imageUrl && (
              <div className="relative h-64 sm:h-80 w-full bg-slate-100">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="p-6 sm:p-10">
              {/* Category, Level, Read Time */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-bold px-3 py-1 rounded-md">
                  {article.category}
                </span>
                {article.level && (
                  <span className="bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-md">
                    {article.level}
                  </span>
                )}
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{article.readTimeMinutes || 5} min read</span>
                </div>
                <span>•</span>
                <span className="text-xs text-slate-500 font-medium">Author: {article.author}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
                {article.title}
              </h1>

              <div className="p-4 bg-emerald-50/70 border-l-4 border-emerald-600 rounded-r-lg text-sm sm:text-base text-emerald-950 font-medium mb-8">
                {article.summary}
              </div>

              {/* Body Content */}
              <div className="prose prose-slate max-w-none text-slate-800 text-sm sm:text-base leading-relaxed space-y-4 whitespace-pre-line">
                {article.content}
              </div>

              {/* CTA Explore Courses Related to this Guide */}
              <div className="mt-10 p-6 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h4 className="text-base font-bold text-white">Looking for the recommended courses?</h4>
                  <p className="text-xs text-slate-300 mt-0.5">Explore verified partner lectures with authorized institute coupon discounts.</p>
                </div>
                <button
                  onClick={() => onNavigate('all-courses', { level: article.level !== 'All' ? article.level : undefined })}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-xs transition shrink-0"
                >
                  Browse {article.level || 'All'} Courses
                </button>
              </div>

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Topics:</span>
                  {article.tags.map((t) => (
                    <span key={`${article.id}-tag-${t}`} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </article>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <div className="mt-12">
              <h3 className="text-lg font-bold text-slate-900 mb-4">More Study & Faculty Guides</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedArticles.map(a => (
                  <div
                    key={a.id}
                    onClick={() => { setActiveSlug(a.slug); onNavigate('resources', { slug: a.slug }); }}
                    className="bg-white p-4 rounded-xl border border-slate-200 hover:border-emerald-300 shadow-2xs hover:shadow-xs transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                        {a.category}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 mt-2 line-clamp-2 hover:text-emerald-700 transition">
                        {a.title}
                      </h4>
                    </div>
                    <div className="mt-3 text-[11px] text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{a.readTimeMinutes || 5} min read</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    );
  }

  // --- LISTING VIEW ---
  let filtered = allArticles;
  if (selectedLevel !== 'All') {
    filtered = filtered.filter(a => a.level === selectedLevel || a.level === 'All');
  }
  if (selectedCategory !== 'All') {
    filtered = filtered.filter(a => a.category === selectedCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(a =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.tags?.some(t => t.toLowerCase().includes(q))
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8 pb-6 border-b border-slate-200">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80 mb-2">
            <GraduationCap className="w-3.5 h-3.5 text-emerald-600" />
            <span>Academic Preparation & Faculty Roadmaps</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            CA Study Resources & Faculty Guides
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
            Unbiased faculty evaluation frameworks, both-groups timeline planners, Google Drive vs Pen Drive hardware guides, and paper-specific scoring strategies.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search guides (e.g. FR faculty comparison, 9 month study plan, Google Drive vs Pen Drive)..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Level Toggle Buttons */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold shrink-0">
              {levels.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-3 py-1.5 rounded-md transition ${
                    selectedLevel === lvl
                      ? 'bg-white text-slate-900 shadow-2xs font-bold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Topic:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Resources Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No guides matching your criteria</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting your search query or switching to "All" levels.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                id={`resources-page-card-${item.id}`}
                onClick={() => { setActiveSlug(item.slug); onNavigate('resources', { slug: item.slug }); }}
                className="bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition duration-200 flex flex-col overflow-hidden cursor-pointer group hover:border-emerald-300"
              >
                <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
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
                      {new Date(item.publishedDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 inline-flex items-center gap-1 group-hover:translate-x-0.5 transition">
                      Read Full Guide
                      <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
