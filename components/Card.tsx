import React from 'react';

type CardVariant = 'default' | 'bordered' | 'elevated' | 'gradient';

interface CardProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  variant?: CardVariant;
  className?: string;
  children?: React.ReactNode;
  onClick?: () => void;
  footer?: React.ReactNode;
  badge?: string;
}

export const Card: React.FC<CardProps> = ({ 
  title, 
  description, 
  icon,
  variant = 'default',
  className = '',
  children,
  onClick,
  footer,
  badge
}) => {
  const variants: Record<CardVariant, string> = {
    default: "bg-white border border-slate-200 shadow-sm hover:shadow-md",
    bordered: "bg-white border-2 border-slate-300 hover:border-indigo-400",
    elevated: "bg-white shadow-lg hover:shadow-xl",
    gradient: "bg-gradient-to-br from-indigo-50 to-white border border-indigo-100"
  };

  const interactive = onClick ? 'cursor-pointer transform hover:-translate-y-0.5' : '';

  return (
    <div 
      className={`
        p-6 rounded-xl transition-all duration-200 group relative
        ${variants[variant]}
        ${interactive}
        ${className}
      `}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {badge && (
        <span className="absolute top-3 right-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
          {badge}
        </span>
      )}
      
      {icon && (
        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-100 transition-colors shadow-sm">
          {icon}
        </div>
      )}
      
      {title && (
        <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-700 transition-colors">
          {title}
        </h3>
      )}
      
      {description && (
        <p className="text-slate-600 leading-relaxed text-sm">
          {description}
        </p>
      )}
      
      {children}
      
      {footer && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          {footer}
        </div>
      )}
    </div>
  );
};