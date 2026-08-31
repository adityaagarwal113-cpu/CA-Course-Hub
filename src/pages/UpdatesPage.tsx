import React, { useState, useEffect } from 'react';
import { 
  BellRing, 
  Calendar, 
  Search, 
  Tag, 
  Sparkles, 
  ArrowLeft, 
  Share2, 
  BookOpen, 
  ChevronRight,
  Filter,
  CheckCircle2,
  Clock
} from 'lucide-react';
import { UpdateItem, UpdateCategory, PageView } from '../types';
import { DataService } from '../services/dataService';

interface UpdatesPageProps {
  onNavigate: (view: PageView, params?: any) => void;
  slug?: string;
}

export const UpdatesPage: React.FC<UpdatesPageProps> = ({ onNavigate, slug }) => {
  const [selectedCategory, setSelectedCategory] = useState<UpdateCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | undefined>(slug);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setActiveSlug(slug);
    window.scrollTo(0, 0);
  }, [slug]);

  const allUpdates = DataService.getUpdates('PUBLISHED');

  // Categories list
  const categories: (UpdateCategory | 'All')[] = [
    'All',
    'Exam Announcements',
    'Batch Announcements',
    'CA Education Updates',
    'Platform Announcements'
  ];

  // If a slug is active, show the Article Detail View
  if (activeSlug) {
    const article = DataService.getUpdateBySlug(activeSlug);
    const relatedUpdates = allUpdates.filter(u => u.slug !== activeSlug).slice(0, 3);

    if (!article) {
      return (
        <div className="min-h-screen bg-slate-50 py-16 px-4">
          <div className="max-w-3xl mx-auto text-center bg-white p-10 rounded-2xl border border-slate-200 shadow-sm">
            <BellRing className="w-12 h-12 text-slate-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Update Not Found</h2>
            <p className="text-slate-600 mb-6 text-sm">The update announcement you are looking for may have been archived or moved.</p>
            <button
              onClick={() => { setActiveSlug(undefined); onNavigate('updates'); }}
              className="px-5 py-2.5 bg-blue-700 text-white font-bold rounded-lg text-sm hover:bg-blue-800 transition inline-flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to All Updates</span>
            </button>
          </div>
        </div>
      );
    }

    const handleShare = () => {
      if (navigator.share) {
        navigator.share({
          title: article.title,
          text: article.shortDescription,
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
          
          {/* Breadcrumb / Back button */}
          <div className="mb-6 flex items-center justify-between">
            <button
              onClick={() => { setActiveSlug(undefined); onNavigate('updates'); }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700 transition group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Back to Latest Updates</span>
            </button>

            <button
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition shadow-2xs"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-500" />
              <span>{copied ? 'Link Copied!' : 'Share Update'}</span>
            </button>
          </div>

          {/* Article Header Card */}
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
              {/* Category and Date Header */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-blue-100 text-blue-900 border border-blue-200 text-xs font-bold px-3 py-1 rounded-md">
                  {article.category}
                </span>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Published {new Date(article.publishedDate).toLocaleDateString('en-IN', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                </div>
                <span>•</span>
                <span className="text-xs text-slate-500 font-medium">Author: {article.author}</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
                {article.title}
              </h1>

              <div className="p-4 bg-slate-50 border-l-4 border-blue-600 rounded-r-lg text-sm sm:text-base text-slate-700 italic mb-8">
                {article.shortDescription}
              </div>

              {/* Body Content */}
              <div className="prose prose-slate max-w-none text-slate-800 text-sm sm:text-base leading-relaxed space-y-4 whitespace-pre-line">
                {article.content}
              </div>

              {/* Tags */}
              {article.tags && article.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500">Related Tags:</span>
                  {article.tags.map((t) => (
                    <span key={`${article.id}-tag-${t}`} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md font-medium">
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </article>

          {/* Related Updates Section */}
          {relatedUpdates.length > 0 && (
            <div className="mt-12">
              <h3 className="text-lg font-bold text-slate-900 mb-4">Other Recent Updates</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedUpdates.map(u => (
                  <div
                    key={u.id}
                    onClick={() => { setActiveSlug(u.slug); onNavigate('updates', { slug: u.slug }); }}
                    className="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-300 shadow-2xs hover:shadow-xs transition cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                        {u.category}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 mt-2 line-clamp-2 hover:text-blue-700 transition">
                        {u.title}
                      </h4>
                    </div>
                    <div className="mt-3 text-[11px] text-slate-500">
                      {new Date(u.publishedDate).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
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
  let filtered = allUpdates;
  if (selectedCategory !== 'All') {
    filtered = filtered.filter(u => u.category === selectedCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(u => 
      u.title.toLowerCase().includes(q) || 
      u.shortDescription.toLowerCase().includes(q) ||
      u.tags?.some(t => t.toLowerCase().includes(q))
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8 pb-6 border-b border-slate-200">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200/80 mb-2">
            <BellRing className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
            <span>Official Academic Bulletin</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Latest CA Updates & Announcements
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-3xl">
            Stay informed with verified ICAI examination dates, attempt transition guidelines, new fast-track batch launches, and platform enhancements.
          </p>
        </div>

        {/* Filter and Search Bar */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-xs mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search announcements by title, keyword, or faculty..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3" /> Categories:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Updates Listing Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <BellRing className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No updates matching your filter</h3>
            <p className="text-xs text-slate-500 mt-1">Try clearing your search query or selecting "All" categories.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <article
                key={item.id}
                id={`updates-page-card-${item.id}`}
                onClick={() => { setActiveSlug(item.slug); onNavigate('updates', { slug: item.slug }); }}
                className="bg-white rounded-xl border border-slate-200/90 shadow-xs hover:shadow-md transition duration-200 flex flex-col overflow-hidden cursor-pointer group hover:border-blue-300"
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
                    <div className="w-full h-full flex items-center justify-center bg-blue-900/10">
                      <BookOpen className="w-12 h-12 text-blue-400" />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="bg-slate-900/80 text-white text-xs font-semibold px-2.5 py-0.5 rounded backdrop-blur-xs">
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
                      Read Full Update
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
