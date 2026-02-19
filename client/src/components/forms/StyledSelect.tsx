
import * as React from 'react';
import DynamicIcon from '../icons';

interface StyledSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  // no custom props needed for now
}

const StyledSelect: React.FC<StyledSelectProps> = ({ className, children, ...props }) => {
  const baseClasses = "w-full pl-3 pr-8 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-custom placeholder-gray-500 bg-white shadow-sm transition-colors duration-150 ease-in-out hover:border-gray-400 appearance-none dark:bg-dark-hover-bg dark:border-dark-border dark:text-white dark:hover:border-slate-500";
  
  return (
    <div className="relative w-full">
      <select
        className={`${baseClasses} ${className}`}
        {...props}
      >
        {children}
      </select>
      <DynamicIcon 
        name="ChevronDownIcon" 
        className="w-4 h-4 text-gray-500 absolute right-2.5 top-1/2 transform -translate-y-1/2 pointer-events-none" 
      />
    </div>
  );
};

export default StyledSelect;
