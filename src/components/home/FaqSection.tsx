import React, { useState } from 'react';
import { 
  ChevronDown, 
  HelpCircle, 
  Search, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { FaqCategory, PageView } from '../../types';

interface FaqSectionProps {
  onNavigate?: (view: PageView, params?: any) => void;
  heading?: string;
  subtitle?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({
  onNavigate,
  heading = 'Frequently Asked Questions',
  subtitle = 'Everything you need to know about CA courses, payments, validity, software players, and key activation.'
}) => {
  const [selectedCategory, setSelectedCategory] = useState<FaqCategory | 'All'>('All');
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [searchQuery, setSearchQuery] = useState('');

  const categories: (FaqCategory | 'All')[] = [
    'All', 
    'Courses', 
    'Payment', 
    'Activation', 
    'Validity', 
    'Orders', 
    'Discounts', 
    'Refunds'
  ];

  let faqs = DataService.getFaqs(selectedCategory, true);
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    faqs = faqs.filter(f => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q));
  }

  const toggleFaq = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq-section" className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200/80 mb-3">
            <HelpCircle className="w-3.5 h-3.5 text-blue-600" />
            <span>Got Questions? We Have Answers</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {subtitle}
          </p>
        </div>

        {/* Search and Category Filter */}
        <div className="mb-8 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions (e.g. validity, serial key, UPI, refunds)..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-hidden focus:ring-2 focus:ring-blue-600 shadow-xs"
            />
          </div>

          {/* Categories Pill Bar */}
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setSelectedCategory(cat); setOpenIndex(0); }}
                className={`px-3 py-1 text-xs rounded-full font-semibold transition ${
                  selectedCategory === cat
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-3">
          {faqs.length === 0 ? (
            <div className="bg-white p-8 text-center rounded-xl border border-slate-200 text-slate-500 text-sm">
              No matching questions found. Try searching for a different keyword or contact our support team.
            </div>
          ) : (
            faqs.map((faq, idx) => (
              <div
                key={faq.id}
                id={`faq-item-${faq.id}`}
                className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden transition"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-slate-900 hover:text-blue-700 transition"
                >
                  <span className="text-sm sm:text-base leading-snug">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      openIndex === idx ? 'rotate-180 text-blue-700' : ''
                    }`}
                  />
                </button>

                {openIndex === idx && (
                  <div className="px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    <p>{faq.answer}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                        Category: {faq.category}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer Support Link */}
        <div className="mt-8 text-center text-xs text-slate-500">
          Still have questions?{' '}
          <button
            onClick={() => onNavigate && onNavigate('need-help')}
            className="font-bold text-blue-700 hover:underline"
          >
            Visit Student Counseling & Support Desk
          </button>
        </div>

      </div>
    </section>
  );
};
