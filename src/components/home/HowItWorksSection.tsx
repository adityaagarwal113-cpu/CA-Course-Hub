import React from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  BadgePercent, 
  ShoppingCart, 
  QrCode, 
  MapPin, 
  KeyRound, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { DataService } from '../../services/dataService';
import { HowItWorksStep, PageView } from '../../types';

interface HowItWorksSectionProps {
  onNavigate?: (view: PageView, params?: any) => void;
  heading?: string;
  subtitle?: string;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  onNavigate,
  heading = 'How CA Course Hub Works',
  subtitle = 'From finding the right lecture to official serial key activation in 7 simple steps.'
}) => {
  const steps = DataService.getHowItWorksSteps(true);

  const getStepIcon = (iconName?: string) => {
    switch (iconName) {
      case 'Search':
        return <Search className="w-5 h-5 text-blue-600" />;
      case 'SlidersHorizontal':
        return <SlidersHorizontal className="w-5 h-5 text-indigo-600" />;
      case 'BadgePercent':
        return <BadgePercent className="w-5 h-5 text-emerald-600" />;
      case 'ShoppingCart':
        return <ShoppingCart className="w-5 h-5 text-amber-600" />;
      case 'QrCode':
        return <QrCode className="w-5 h-5 text-purple-600" />;
      case 'MapPin':
        return <MapPin className="w-5 h-5 text-cyan-600" />;
      case 'KeyRound':
        return <KeyRound className="w-5 h-5 text-rose-600" />;
      default:
        return <Sparkles className="w-5 h-5 text-blue-600" />;
    }
  };

  return (
    <section id="how-it-works-section" className="py-16 bg-slate-50 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200/80 mb-3">
            <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            <span>Simple, Fast & Transparent</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            {subtitle}
          </p>
        </div>

        {/* 7-Step Workflow Layout */}
        <div className="relative">
          {/* Timeline bar on desktop */}
          <div className="hidden lg:block absolute top-1/2 left-4 right-4 h-0.5 bg-slate-200 -translate-y-6 z-0" />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 relative z-10">
            {steps.map((step) => (
              <div
                key={step.stepNumber}
                id={`how-it-works-step-${step.stepNumber}`}
                className="bg-white rounded-xl p-4 border border-slate-200/90 shadow-xs hover:shadow-md transition duration-200 flex flex-col justify-between group hover:border-blue-300"
              >
                <div>
                  {/* Step badge & Icon */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {getStepIcon(step.icon)}
                    </div>
                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-blue-100 text-blue-900">
                      Step {step.stepNumber}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 mb-1 group-hover:text-blue-700 transition">
                    {step.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Banner */}
        {onNavigate && (
          <div className="mt-12 text-center">
            <button
              onClick={() => onNavigate('all-courses')}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-bold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition shadow-sm"
            >
              <span>Start Exploring Courses</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

      </div>
    </section>
  );
};
