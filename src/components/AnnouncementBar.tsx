import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, Sparkles, Tag, ArrowRight } from 'lucide-react';
import { Announcement, PageView } from '../types';
import { DataService } from '../services/dataService';

interface AnnouncementBarProps {
  onNavigate: (page: PageView, params?: any) => void;
}

export const AnnouncementBar: React.FC<AnnouncementBarProps> = ({ onNavigate }) => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  const loadAnnouncements = () => {
    const active = DataService.getActiveAnnouncements();
    setAnnouncements(active);
  };

  useEffect(() => {
    loadAnnouncements();
    const unsub = DataService.subscribeToData?.(loadAnnouncements);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  // Auto-cycle announcements every 6 seconds if multiple
  useEffect(() => {
    if (announcements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % announcements.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [announcements.length]);

  if (isDismissed || announcements.length === 0) return null;

  const current = announcements[currentIndex];

  const handleAction = () => {
    if (current.targetPage) {
      onNavigate(current.targetPage, current.targetParams);
    } else if (current.link) {
      onNavigate(current.link as PageView, current.targetParams);
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev - 1 + announcements.length) % announcements.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex(prev => (prev + 1) % announcements.length);
  };

  return (
    <div className="bg-zinc-950 text-white text-xs border-b border-zinc-800 relative z-30 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-3">
        {/* Left Indicator & Controls */}
        <div className="flex items-center space-x-2 shrink-0 hidden sm:flex">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          {current.badge && (
            <span className="bg-amber-400 text-zinc-950 font-extrabold text-[10px] uppercase px-2 py-0.5 rounded tracking-wider">
              {current.badge}
            </span>
          )}
        </div>

        {/* Center Text with Carousel Transition */}
        <div 
          onClick={handleAction}
          className="flex-1 flex items-center justify-center space-x-2 text-center cursor-pointer group py-0.5 overflow-hidden"
        >
          <span className="sm:hidden">
            {current.badge && (
              <span className="bg-amber-400 text-zinc-950 font-extrabold text-[9px] uppercase px-1.5 py-0.2 rounded mr-1.5 tracking-wider">
                {current.badge}
              </span>
            )}
          </span>
          <span className="text-zinc-200 group-hover:text-white font-medium text-xs truncate max-w-xl transition-colors">
            {current.text}
          </span>
          {(current.linkText || current.targetPage) && (
            <span className="inline-flex items-center text-amber-400 group-hover:text-amber-300 font-bold underline text-xs shrink-0 transition-colors">
              {current.linkText || 'Learn More'}
              <ArrowRight className="w-3 h-3 ml-1 group-hover:translate-x-0.5 transition-transform" />
            </span>
          )}
        </div>

        {/* Right Arrows & Dismiss */}
        <div className="flex items-center space-x-2 shrink-0">
          {announcements.length > 1 && (
            <div className="flex items-center space-x-1 bg-zinc-900 border border-zinc-800 rounded-md p-0.5">
              <button
                onClick={handlePrev}
                title="Previous announcement"
                className="text-zinc-400 hover:text-white p-0.5 rounded hover:bg-zinc-800 transition cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[10px] text-zinc-500 px-1 font-mono">
                {currentIndex + 1}/{announcements.length}
              </span>
              <button
                onClick={handleNext}
                title="Next announcement"
                className="text-zinc-400 hover:text-white p-0.5 rounded hover:bg-zinc-800 transition cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          <button
            onClick={() => setIsDismissed(true)}
            title="Dismiss announcement"
            className="text-zinc-500 hover:text-zinc-300 p-1 rounded transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
