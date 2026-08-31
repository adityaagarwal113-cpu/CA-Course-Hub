import React, { useState } from 'react';
import { 
  MessageSquare, 
  X, 
  Headphones, 
  Clock, 
  Sparkles, 
  ExternalLink,
  Phone,
  HelpCircle
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { PageView } from '../../types';

interface FloatingSupportButtonProps {
  onNavigate?: (view: PageView, params?: any) => void;
}

export const FloatingSupportButton: React.FC<FloatingSupportButtonProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const settings = DataService.getSettings();
  
  const floatingConfig = settings.floatingSupport || {
    enabled: true,
    whatsappNumber: '+91 98765 43210',
    defaultMessage: 'Hi CA Course Hub! I need guidance on choosing the right CA course / faculty for my upcoming exam attempt.',
    position: 'bottom-right',
    phoneSupportNumber: '+91 88888 77777',
    supportHours: 'Mon-Sat 9:30 AM - 7:00 PM IST'
  };

  if (floatingConfig.enabled === false) return null;

  const whatsappClean = floatingConfig.whatsappNumber.replace(/[^0-9]/g, '');

  const openWhatsApp = () => {
    const text = encodeURIComponent(floatingConfig.defaultMessage);
    window.open(`https://wa.me/${whatsappClean}?text=${text}`, '_blank');
    setIsOpen(false);
  };

  return (
    <div id="floating-support-container" className="fixed bottom-6 right-6 z-50">
      {/* Popover Card */}
      {isOpen && (
        <div 
          id="floating-support-modal"
          className="mb-3 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200"
        >
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center">
                  <Headphones className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">CA Student Support</h4>
                  <div className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Advisors Online</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white transition p-1"
                aria-label="Close support dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-3 text-xs">
            <p className="text-slate-600 leading-relaxed">
              Need help deciding between faculties, validating attempt terms, or tracking physical book delivery?
            </p>

            {/* Direct WhatsApp Action */}
            <button
              id="floating-whatsapp-action"
              onClick={openWhatsApp}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition shadow-xs"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </button>

            {/* Course Counseling Link */}
            {onNavigate && (
              <button
                id="floating-counseling-action"
                onClick={() => { setIsOpen(false); onNavigate('need-help'); }}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl transition border border-slate-200"
              >
                <HelpCircle className="w-4 h-4 text-blue-600" />
                <span>Course Decision Counseling</span>
              </button>
            )}

            {/* Support Hours */}
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span>{floatingConfig.supportHours}</span>
              </div>
              <span>Verified Desk</span>
            </div>
          </div>
        </div>
      )}

      {/* Main Trigger Button */}
      <button
        id="floating-support-trigger-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Need Help? Open Student Support Desk"
        className="flex items-center gap-2.5 px-4 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-full shadow-xl hover:shadow-2xl transition transform hover:-translate-y-0.5 font-bold text-xs sm:text-sm border border-blue-500/30 group"
      >
        <div className="relative">
          <MessageSquare className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-blue-700" />
        </div>
        <span>Need Help?</span>
      </button>
    </div>
  );
};
