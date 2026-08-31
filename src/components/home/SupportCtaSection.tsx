import React from 'react';
import { 
  Headphones, 
  MessageSquare, 
  PhoneCall, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { PageView } from '../../types';
import { DataService } from '../../services/dataService';

interface SupportCtaSectionProps {
  onNavigate: (view: PageView, params?: any) => void;
  heading?: string;
  subtitle?: string;
}

export const SupportCtaSection: React.FC<SupportCtaSectionProps> = ({
  onNavigate,
  heading = 'Need Help Choosing the Right CA Faculty or Batch?',
  subtitle = 'Talk to our student mentors for personalized faculty comparisons, attempt validity guidance, and combo recommendations.'
}) => {
  const settings = DataService.getSettings();
  const whatsappNum = settings.floatingSupport?.whatsappNumber || '+91 98765 43210';
  const whatsappClean = whatsappNum.replace(/[^0-9]/g, '');
  const supportHours = settings.floatingSupport?.supportHours || 'Mon - Sat: 9:30 AM to 7:00 PM IST';

  const handleWhatsAppChat = () => {
    const text = encodeURIComponent("Hi CA Course Hub! I need guidance on choosing the right CA course / faculty for my upcoming exam attempt.");
    window.open(`https://wa.me/${whatsappClean}?text=${text}`, '_blank');
  };

  return (
    <section id="support-cta-section" className="py-14 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white relative overflow-hidden">
      {/* Decorative shapes */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-white/10 border border-white/20 rounded-2xl p-8 sm:p-10 backdrop-blur-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            {/* Left Column: Heading & Points */}
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-blue-500/30 text-blue-200 border border-blue-400/40">
                <Headphones className="w-3.5 h-3.5" />
                <span>Dedicated CA Student Advisory Desk</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {heading}
              </h2>

              <p className="text-sm sm:text-base text-slate-200 max-w-xl leading-relaxed">
                {subtitle}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Unbiased Faculty Comparison</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Attempt Validity Checking</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Combo Discount Maximization</span>
                </div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Player & Serial Key Assistance</span>
                </div>
              </div>
            </div>

            {/* Right Column: Direct CTA Buttons */}
            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
              <button
                id="support-whatsapp-btn"
                onClick={handleWhatsAppChat}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-emerald-600 hover:bg-emerald-500 text-white transition shadow-lg shadow-emerald-900/30 group"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                id="support-counseling-btn"
                onClick={() => onNavigate('need-help')}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-bold bg-white text-slate-900 hover:bg-slate-100 transition shadow-xs group"
              >
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>Course Decision Counseling</span>
                <ArrowRight className="w-4 h-4 text-slate-400 transition-transform group-hover:translate-x-1" />
              </button>

              <div className="text-center pt-1 text-xs text-slate-300">
                Support Hours: <span className="font-semibold text-white">{supportHours}</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};
