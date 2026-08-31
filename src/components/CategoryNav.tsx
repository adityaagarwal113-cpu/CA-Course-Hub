import React, { useState, useEffect } from 'react';
import { 
  GraduationCap, 
  BookOpen, 
  Layers, 
  FileText, 
  Sparkles, 
  Tag, 
  Percent, 
  CheckCircle, 
  ChevronRight,
  Bookmark
} from 'lucide-react';
import { MarketplaceCategory, PageView, CALevel } from '../types';
import { DataService } from '../services/dataService';

interface CategoryNavProps {
  onNavigate: (page: PageView, params?: any) => void;
  selectedLevel?: CALevel | 'All';
  onSelectLevel?: (level: CALevel | 'All') => void;
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  onNavigate,
  selectedLevel = 'All',
  onSelectLevel
}) => {
  const [categories, setCategories] = useState<MarketplaceCategory[]>([]);

  const loadCategories = () => {
    const list = DataService.getActiveCategories();
    setCategories(list);
  };

  useEffect(() => {
    loadCategories();
    const unsub = DataService.subscribeToData?.(loadCategories);
    return () => {
      if (unsub) unsub();
    };
  }, []);

  const handleCategoryClick = (cat: MarketplaceCategory) => {
    if (cat.level) {
      if (onSelectLevel) onSelectLevel(cat.level);
      onNavigate('all-courses', { level: cat.level });
    } else if (cat.slug === 'combos') {
      onNavigate('combos');
    } else if (cat.slug === 'offers') {
      onNavigate('all-courses', { discountOnly: true });
    } else if (cat.slug === 'test-series') {
      onNavigate('all-courses', { type: 'Test Series' });
    } else if (cat.slug === 'books') {
      onNavigate('all-courses', { type: 'Books' });
    } else {
      onNavigate('all-courses');
    }
  };

  const getIcon = (slug: string) => {
    switch (slug) {
      case 'ca-final':
      case 'ca-intermediate':
      case 'ca-foundation':
        return <GraduationCap className="w-3.5 h-3.5" />;
      case 'combos':
        return <Layers className="w-3.5 h-3.5 text-amber-600" />;
      case 'test-series':
        return <FileText className="w-3.5 h-3.5 text-indigo-600" />;
      case 'books':
        return <BookOpen className="w-3.5 h-3.5 text-emerald-600" />;
      case 'offers':
        return <Percent className="w-3.5 h-3.5 text-rose-600" />;
      default:
        return <Bookmark className="w-3.5 h-3.5 text-zinc-500" />;
    }
  };

  return (
    <div className="bg-white border-b border-zinc-200/80 shadow-xs relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center space-x-1 sm:space-x-2 py-2 overflow-x-auto no-scrollbar scroll-smooth">
          {categories.map(cat => {
            const isLevelActive = cat.level && selectedLevel === cat.level;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryClick(cat)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer shrink-0 ${
                  isLevelActive
                    ? 'bg-zinc-900 text-white shadow-xs'
                    : 'text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100/80'
                }`}
              >
                <span className={isLevelActive ? 'text-amber-400' : 'text-zinc-500'}>
                  {getIcon(cat.slug)}
                </span>
                <span>{cat.name}</span>
                {cat.badge && (
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded-full uppercase tracking-wider ${
                    isLevelActive
                      ? 'bg-amber-400 text-zinc-950'
                      : cat.slug === 'combos'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-zinc-100 text-zinc-600'
                  }`}>
                    {cat.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
