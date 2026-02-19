
import * as React from 'react';

interface StyledInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  // no custom props needed for now
}

const StyledInput = React.forwardRef<HTMLInputElement, StyledInputProps>(({ className, ...props }, ref) => {
  const baseClasses = "w-full px-2.5 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-900 focus:outline-none focus:ring-1 focus:ring-teal-custom placeholder-gray-500 bg-white shadow-sm transition-colors duration-150 ease-in-out hover:border-gray-400 dark:bg-dark-hover-bg dark:border-dark-border dark:text-white dark:placeholder-gray-400 dark:hover:border-slate-500";

  return (
    <input
      ref={ref}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );
});

StyledInput.displayName = 'StyledInput';

export default StyledInput;
