import React, { useState } from 'react';
import { 
  Mail, 
  Send, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { DataService } from '../../services/dataService';

interface NewsletterSectionProps {
  heading?: string;
  subtitle?: string;
}

export const NewsletterSection: React.FC<NewsletterSectionProps> = ({
  heading = 'Never Miss an ICAI Announcement or Batch Offer',
  subtitle = 'Get exam schedule notifications, new syllabus fastrack launches, and exclusive partner coupon codes delivered directly to your inbox.'
}) => {
  const [email, setEmail] = useState('');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Exam Dates', 'Discount Coupons']);
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; message?: string }>({ type: 'idle' });

  const interestOptions = [
    'Exam Dates', 
    'Batch Launches', 
    'Discount Coupons', 
    'Free Study Material', 
    'New Syllabus Updates'
  ];

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus({ type: 'error', message: 'Please enter a valid email address.' });
      return;
    }
    const result = DataService.subscribeNewsletter(email, selectedInterests);
    if (result.success) {
      setStatus({ type: 'success', message: result.message });
      setEmail('');
    } else {
      setStatus({ type: 'error', message: result.message });
    }
  };

  return (
    <section id="newsletter-section" className="py-14 bg-slate-900 text-white border-t border-slate-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-3">
          <Mail className="w-3.5 h-3.5 text-blue-400" />
          <span>CA Student Digest</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          {heading}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
          {subtitle}
        </p>

        {/* Subscription Form */}
        <form onSubmit={handleSubscribe} className="mt-8 max-w-xl mx-auto space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setStatus({ type: 'idle' }); }}
                placeholder="Enter your student email address..."
                className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-sm text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-xs"
              />
            </div>
            <button
              id="newsletter-subscribe-btn"
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-bold transition shadow-sm"
            >
              <span>Subscribe Free</span>
              <Send className="w-4 h-4" />
            </button>
          </div>

          {/* Interest Checkbox Pills */}
          <div className="pt-2">
            <div className="text-xs text-slate-400 mb-2 font-medium">Select your notification preferences:</div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {interestOptions.map((opt) => {
                const isSelected = selectedInterests.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleInterest(opt)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                      isSelected 
                        ? 'bg-blue-600/30 text-blue-300 border border-blue-400/50' 
                        : 'bg-slate-800 text-slate-400 border border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}{opt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback Message */}
          {status.type === 'success' && (
            <div className="p-3 bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 text-xs rounded-lg flex items-center justify-center gap-2 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          {status.type === 'error' && (
            <div className="p-3 bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs rounded-lg flex items-center justify-center gap-2 font-medium">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{status.message}</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-4 text-xs text-slate-400 pt-2">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Zero spam guarantee</span>
            </div>
            <span>•</span>
            <span>Unsubscribe anytime in 1-click</span>
          </div>
        </form>

      </div>
    </section>
  );
};
