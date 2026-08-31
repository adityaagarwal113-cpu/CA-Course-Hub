import React from 'react';

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode;
  className?: string;
}

export const H1: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <h1
    className={`font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight ${className}`}
    {...props}
  >
    {children}
  </h1>
);

export const H2: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <h2
    className={`font-serif text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight ${className}`}
    {...props}
  >
    {children}
  </h2>
);

export const H3: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <h3
    className={`font-serif text-lg sm:text-xl font-bold text-slate-900 tracking-tight ${className}`}
    {...props}
  >
    {children}
  </h3>
);

export const H4: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <h4
    className={`font-sans text-base font-bold text-slate-900 tracking-tight ${className}`}
    {...props}
  >
    {children}
  </h4>
);

export const Lead: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <p
    className={`font-sans text-base sm:text-lg text-slate-600 leading-relaxed ${className}`}
    {...props}
  >
    {children}
  </p>
);

export const Text: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <p
    className={`font-sans text-sm text-slate-700 leading-relaxed ${className}`}
    {...props}
  >
    {children}
  </p>
);

export const Subtle: React.FC<TypographyProps> = ({ children, className = '', ...props }) => (
  <p
    className={`font-sans text-xs text-slate-500 leading-normal ${className}`}
    {...props}
  >
    {children}
  </p>
);

export const PriceDisplay: React.FC<{
  mrp: number;
  partnerPrice: number;
  savings?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}> = ({ mrp, partnerPrice, savings, size = 'md', className = '' }) => {
  const calculatedSavings = savings !== undefined ? savings : Math.max(0, mrp - partnerPrice);

  const priceSizes = {
    sm: 'text-base font-bold',
    md: 'text-xl sm:text-2xl font-extrabold',
    lg: 'text-2xl sm:text-3xl font-black',
  };

  const mrpSizes = {
    sm: 'text-xs',
    md: 'text-xs sm:text-sm',
    lg: 'text-sm',
  };

  return (
    <div className={`flex flex-col ${className}`}>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className={`text-slate-900 tracking-tight font-sans ${priceSizes[size]}`}>
          ₹{partnerPrice.toLocaleString('en-IN')}
        </span>
        {mrp > partnerPrice && (
          <span className={`text-slate-400 line-through font-medium ${mrpSizes[size]}`}>
            ₹{mrp.toLocaleString('en-IN')}
          </span>
        )}
      </div>
      {calculatedSavings > 0 && (
        <span className="text-[11px] font-bold text-emerald-700 mt-0.5">
          Save ₹{calculatedSavings.toLocaleString('en-IN')} with partner discount
        </span>
      )}
    </div>
  );
};
