
import * as React from 'react';
import { AuthContext } from '../contexts/AuthContext';

const Logo: React.FC<{ className?: string }> = ({ className = '' }) => {
    // Use useContext directly to avoid throwing if used outside provider (though unlikely for this component)
    const context = React.useContext(AuthContext);
    const companyName = context?.companyName || 'Volmax Group';
    const companyLogo = context?.companyLogo;

    if (companyLogo) {
        return (
            <img
                src={companyLogo}
                alt={companyName}
                className={`h-28 w-auto max-w-full object-contain mx-auto block ${className}`}
            />
        );
    }

    // Split logic: First word Bold, rest Light
    const parts = companyName.split(' ');
    const first = parts[0];
    const rest = parts.slice(1).join(' ');

    return (
        <div className={`flex flex-col items-center ${className}`}>
            {/* Main logo line */}
            <div className="flex items-baseline">
                <span className="text-5xl font-black text-gray-800 dark:text-slate-200 tracking-tighter">{first}</span>
                {rest && <span className="text-5xl font-thin text-gray-600 dark:text-slate-400 tracking-tight ml-2">{rest}</span>}
                {/* Graphic part - Only show if using default/text logo to keep it consistent */}
                <div className="relative w-9 h-9 flex items-center justify-center shrink-0 ml-1.5 mb-1">
                    <div className="absolute w-7 h-7 bg-gradient-to-br from-sky-400 to-teal-500 rounded-lg">
                        <div className="absolute inset-0.5 bg-white dark:bg-dark-card-bg rounded-[7px] flex items-center justify-center">
                            <div className="w-3 h-3 border-2 border-sky-500 rounded-sm"></div>
                        </div>
                    </div>
                    <div className="absolute w-2.5 h-2.5 border-2 border-sky-400 rounded-sm -top-0.5 right-0"></div>
                    <div className="absolute w-2.5 h-2.5 border-2 border-teal-500 rounded-sm bottom-0 -left-0.5"></div>
                </div>
            </div>
            {/* Subtitle */}
            <p className="text-xs text-gray-500 dark:text-slate-500 tracking-[0.2em] -mt-1.5">
                IT SERVICES & CONSULTING
            </p>
        </div>
    );
};

export default Logo;
