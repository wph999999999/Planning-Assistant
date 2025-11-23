import React from 'react';

export const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
    <div className={`bg-slate-800 rounded-xl p-4 shadow-lg border border-slate-700 ${className}`}>
        {children}
    </div>
);

export const Button: React.FC<{ 
    onClick?: () => void; 
    children: React.ReactNode; 
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    className?: string;
    disabled?: boolean;
}> = ({ onClick, children, variant = 'primary', className = '', disabled = false }) => {
    const baseStyle = "px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center gap-2";
    const variants = {
        primary: "bg-emerald-500 hover:bg-emerald-600 text-white disabled:bg-emerald-500/50",
        secondary: "bg-slate-700 hover:bg-slate-600 text-slate-100",
        danger: "bg-red-500 hover:bg-red-600 text-white",
        ghost: "hover:bg-slate-800 text-slate-400 hover:text-slate-200"
    };
    return (
        <button 
            onClick={onClick} 
            disabled={disabled}
            className={`${baseStyle} ${variants[variant]} ${className}`}
        >
            {children}
        </button>
    );
};

export const ProgressBar: React.FC<{ percentage: number; colorClass?: string }> = ({ percentage, colorClass = "bg-emerald-500" }) => (
    <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden mt-2">
        <div 
            className={`h-full ${colorClass} transition-all duration-500 ease-out`} 
            style={{ width: `${percentage}%` }}
        />
    </div>
);

export const Modal: React.FC<{ isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }> = ({ isOpen, onClose, title, children }) => {
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <div className="bg-slate-900 rounded-xl w-full max-w-md border border-slate-700 shadow-2xl overflow-hidden">
                <div className="flex justify-between items-center p-4 border-b border-slate-800">
                    <h3 className="text-lg font-bold text-slate-100">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">&times;</button>
                </div>
                <div className="p-4 max-h-[80vh] overflow-y-auto">
                    {children}
                </div>
            </div>
        </div>
    );
};
