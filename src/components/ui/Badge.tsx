import React from 'react';
import { CALevel, ProductAvailability } from '../../types';
import { 
  Sparkles, 
  Flame, 
  Tag, 
  Zap, 
  CheckCircle2, 
  Clock, 
  Award, 
  Trophy, 
  Star,
  Check,
  AlertCircle
} from 'lucide-react';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | 'default'
    | 'secondary'
    | 'outline'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'purple'
    | 'amber';
  size?: 'sm' | 'md';
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'sm',
  className = '',
  children,
  ...props
}) => {
  const variantStyles = {
    default: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
    secondary: 'bg-slate-100 text-slate-700 border-slate-200',
    outline: 'bg-white text-slate-700 border-slate-300',
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-rose-50 text-rose-800 border-rose-200',
    info: 'bg-sky-50 text-sky-800 border-sky-200',
    purple: 'bg-purple-50 text-purple-800 border-purple-200',
    amber: 'bg-amber-50 text-amber-900 border-amber-300',
  };

  const sizeStyles = {
    sm: 'text-[10px] font-bold px-2 py-0.5 rounded-md tracking-wider uppercase',
    md: 'text-xs font-semibold px-2.5 py-1 rounded-lg',
  };

  return (
    <span
      className={`inline-flex items-center justify-center border font-sans select-none whitespace-nowrap ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export const LevelBadge: React.FC<{ level: CALevel; size?: 'sm' | 'md'; className?: string }> = ({
  level,
  size = 'sm',
  className = '',
}) => {
  const getLevelProps = () => {
    switch (level) {
      case 'CA Final':
        return {
          variant: 'danger' as const,
          label: 'CA Final',
          custom: 'bg-rose-50/90 text-rose-800 border-rose-200 shadow-xs',
        };
      case 'CA Intermediate':
        return {
          variant: 'default' as const,
          label: 'CA Inter',
          custom: 'bg-indigo-50/90 text-indigo-800 border-indigo-200 shadow-xs',
        };
      case 'CA Foundation':
        return {
          variant: 'success' as const,
          label: 'CA Foundation',
          custom: 'bg-emerald-50/90 text-emerald-800 border-emerald-200 shadow-xs',
        };
      default:
        return {
          variant: 'secondary' as const,
          label: level,
          custom: '',
        };
    }
  };

  const { variant, label, custom } = getLevelProps();

  return (
    <Badge variant={variant} size={size} className={`${custom} ${className}`}>
      {label}
    </Badge>
  );
};

export const DiscountBadge: React.FC<{
  discountPercentage?: number;
  discountAmount?: number;
  className?: string;
}> = ({ discountPercentage, discountAmount, className = '' }) => {
  if (!discountPercentage && !discountAmount) return null;

  return (
    <span
      className={`inline-flex items-center bg-emerald-600 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-md shadow-xs uppercase tracking-wider ${className}`}
    >
      {discountPercentage ? `${discountPercentage}% OFF` : `SAVE ₹${discountAmount?.toLocaleString('en-IN')}`}
    </span>
  );
};

export interface ProductBadgeProps {
  badge: string;
  className?: string;
  size?: 'sm' | 'md';
}

export const ProductBadge: React.FC<ProductBadgeProps> = ({
  badge,
  className = '',
  size = 'sm',
}) => {
  const normalized = badge.trim();

  const getBadgeConfig = (name: string) => {
    switch (name.toLowerCase()) {
      case 'most popular':
        return {
          bg: 'bg-amber-400 text-zinc-950 border-amber-300 font-extrabold',
          icon: <Flame className="w-3 h-3 mr-1 text-zinc-950 fill-zinc-950" />,
        };
      case 'best seller':
      case 'bestseller':
        return {
          bg: 'bg-amber-500 text-white border-amber-400 font-extrabold',
          icon: <Trophy className="w-3 h-3 mr-1 text-white" />,
        };
      case 'best value':
        return {
          bg: 'bg-emerald-600 text-white border-emerald-500 font-extrabold',
          icon: <Tag className="w-3 h-3 mr-1 text-emerald-100" />,
        };
      case 'biggest discount':
        return {
          bg: 'bg-rose-600 text-white border-rose-500 font-extrabold',
          icon: <Sparkles className="w-3 h-3 mr-1 text-rose-200" />,
        };
      case 'fast track':
      case 'fasttrack':
        return {
          bg: 'bg-sky-600 text-white border-sky-500 font-extrabold',
          icon: <Zap className="w-3 h-3 mr-1 text-sky-200 fill-sky-200" />,
        };
      case 'recommended':
        return {
          bg: 'bg-indigo-600 text-white border-indigo-500 font-extrabold',
          icon: <CheckCircle2 className="w-3 h-3 mr-1 text-indigo-200" />,
        };
      case 'new':
        return {
          bg: 'bg-violet-600 text-white border-violet-500 font-extrabold',
          icon: <Sparkles className="w-3 h-3 mr-1 text-violet-200" />,
        };
      case 'limited offer':
        return {
          bg: 'bg-orange-500 text-white border-orange-400 font-extrabold',
          icon: <Clock className="w-3 h-3 mr-1 text-orange-200" />,
        };
      case 'popular faculty':
        return {
          bg: 'bg-blue-600 text-white border-blue-500 font-extrabold',
          icon: <Award className="w-3 h-3 mr-1 text-blue-200" />,
        };
      default:
        return {
          bg: 'bg-zinc-800 text-white border-zinc-700 font-bold',
          icon: <Star className="w-3 h-3 mr-1 text-amber-300 fill-amber-300" />,
        };
    }
  };

  const config = getBadgeConfig(normalized);
  const sizeClasses = size === 'sm' 
    ? 'text-[10px] px-2 py-0.5 rounded-md' 
    : 'text-xs px-2.5 py-1 rounded-lg';

  return (
    <span
      className={`inline-flex items-center tracking-wider uppercase shadow-xs border ${config.bg} ${sizeClasses} ${className}`}
    >
      {config.icon}
      <span>{normalized}</span>
    </span>
  );
};

export const BadgeTag: React.FC<{
  tag: string;
  className?: string;
  onClick?: () => void;
  active?: boolean;
}> = ({ tag, className = '', onClick, active = false }) => {
  return (
    <span
      onClick={onClick}
      className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition-all select-none ${
        active
          ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
          : 'bg-zinc-100/80 text-zinc-700 border-zinc-200 hover:bg-zinc-200 hover:text-zinc-900 cursor-pointer'
      } ${className}`}
    >
      <Tag className="w-2.5 h-2.5 mr-1 text-zinc-400" />
      <span>{tag}</span>
    </span>
  );
};

export const BestForPill: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2.5 py-1 rounded-lg ${className}`}
    >
      <Check className="w-3 h-3 mr-1 text-emerald-600 shrink-0" />
      <span>{text}</span>
    </span>
  );
};

export const AvailabilityBadge: React.FC<{
  availability?: ProductAvailability;
  className?: string;
}> = ({ availability = 'Available', className = '' }) => {
  switch (availability) {
    case 'Available':
      return (
        <span className={`inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md ${className}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
          In Stock • Fast Dispatch
        </span>
      );
    case 'Out of Stock':
      return (
        <span className={`inline-flex items-center text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-md ${className}`}>
          <AlertCircle className="w-3 h-3 mr-1 text-rose-500" />
          Out of Stock
        </span>
      );
    case 'Coming Soon':
      return (
        <span className={`inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md ${className}`}>
          <Clock className="w-3 h-3 mr-1 text-amber-500" />
          Coming Soon (Pre-Order)
        </span>
      );
    case 'Temporarily Unavailable':
      return (
        <span className={`inline-flex items-center text-[10px] font-bold text-zinc-600 bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded-md ${className}`}>
          Temporarily Unavailable
        </span>
      );
    default:
      return null;
  }
};

