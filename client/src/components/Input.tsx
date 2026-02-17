import React, { type InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    multiline?: boolean;
    rows?: number;
}

const Input: React.FC<InputProps & any> = ({
    label,
    error,
    helperText,
    className = '',
    id,
    multiline,
    rows = 3,
    ...props
}) => {
    const inputId = id || props.name;
    const baseClasses = `
        block w-full rounded-xl border-slate-200 shadow-sm 
        focus:border-primary focus:ring-primary/20 focus:ring-4 transition-all sm:text-sm 
        disabled:bg-slate-50 disabled:text-slate-500
        ${error ? 'border-red-300 text-red-900 placeholder-red-300 focus:border-red-500 focus:ring-red-500' : 'border-slate-200'}
        ${className}
    `;

    return (
        <div className="w-full">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-slate-700 mb-1">
                    {label}
                </label>
            )}
            <div className="relative">
                {multiline ? (
                    <textarea
                        id={inputId}
                        rows={rows}
                        className={baseClasses}
                        {...props}
                    />
                ) : (
                    <input
                        id={inputId}
                        className={baseClasses}
                        {...props}
                    />
                )}
            </div>
            {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
            {!error && helperText && <p className="mt-1 text-sm text-slate-500">{helperText}</p>}
        </div>
    );
};

export default Input;
