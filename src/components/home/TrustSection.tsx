import React from 'react';
import { 
  ShieldCheck, 
  CheckCircle, 
  Tag, 
  Lock, 
  Truck, 
  Headphones,
  Award,
  Sparkles
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { TrustPoint } from '../../types';

interface TrustSectionProps {
  heading?: string;
  subtitle?: string;
}

export const TrustSection: React.FC<TrustSectionProps> = ({
  heading = 'Why CA Students Choose CA Course Hub',
  subtitle = 'India’s authorized marketplace built with complete academic transparency, partner authenticity, and student security.'
}) => {
  const trustPoints = DataService.getTrustPoints(true);

  const getIcon = (iconName?: string) => {
    switch (iconName) {
      case 'ShieldCheck':
        return <ShieldCheck className="w-6 h-6 text-blue-600" />;
      case 'CheckCircle':
        return <CheckCircle className="w-6 h-6 text-emerald-600" />;
      case 'Tag':
        return <Tag className="w-6 h-6 text-amber-600" />;
      case 'Lock':
        return <Lock className="w-6 h-6 text-indigo-600" />;
      case 'Truck':
        return <Truck className="w-6 h-6 text-cyan-600" />;
      case 'Headphones':
        return <Headphones className="w-6 h-6 text-rose-600" />;
      default:
        return <Award className="w-6 h-6 text-blue-600" />;
    }
  };

  const getBgColor = (idx: number) => {
    const colors = [
      'bg-blue-50/70 border-blue-200/80',
      'bg-emerald-50/70 border-emerald-200/80',
      'bg-amber-50/70 border-amber-200/80',
      'bg-indigo-50/70 border-indigo-200/80',
      'bg-cyan-50/70 border-cyan-200/80',
      'bg-rose-50/70 border-rose-200/80'
    ];
    return colors[idx % colors.length];
  };

  return (
    <section id="trust-section" className="py-16 bg-slate-900 text-white relative overflow-hidden">
      {/* Subtle background glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/30 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-blue-400" />
            <span>Guaranteed Authenticity & Security</span>
          </div>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
            {heading}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-300">
            {subtitle}
          </p>
        </div>

        {/* 6 Trust Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trustPoints.map((item, idx) => (
            <div
              key={item.id}
              id={`trust-point-${item.id}`}
              className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-6 hover:border-slate-600 transition duration-200 flex flex-col justify-between backdrop-blur-xs"
            >
              <div>
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 border ${getBgColor(idx)}`}>
                  {getIcon(item.icon)}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>Verified Partner Standard</span>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Trust Badge Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-wrap items-center justify-around gap-6 text-xs text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>Official Faculty Serial Keys</span>
          </div>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            <span>256-Bit Encrypted Payments</span>
          </div>
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-amber-400" />
            <span>Live DTDC / Blue Dart Book Tracking</span>
          </div>
          <div className="flex items-center gap-2">
            <Headphones className="w-4 h-4 text-purple-400" />
            <span>Direct WhatsApp Advisory Desk</span>
          </div>
        </div>

      </div>
    </section>
  );
};
