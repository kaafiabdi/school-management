import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    title?: string;
    description?: string;
    footer?: React.ReactNode;
    noPadding?: boolean;
}

const Card: React.FC<CardProps> = ({
    children,
    className = '',
    title,
    description,
    footer,
    noPadding = false
}) => {
    return (
        <div className={`bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md ${className}`}>
            {(title || description) && (
                <div className="px-6 py-5 border-b border-slate-50">
                    {title && <h3 className="text-xl font-bold text-slate-900">{title}</h3>}
                    {description && <p className="text-sm text-slate-500 mt-1">{description}</p>}
                </div>
            )}
            <div className={noPadding ? '' : 'p-6'}>
                {children}
            </div>
            {footer && (
                <div className="px-6 py-4 bg-slate-50/50 border-t border-slate-100">
                    {footer}
                </div>
            )}
        </div>
    );
};

export default Card;
