
import * as React from 'react';

interface DropdownProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
  width?: string;
}

const Dropdown: React.FC<DropdownProps> = ({ trigger, children, align = 'right', width = 'w-48' }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const toggleOpen = () => setIsOpen(prev => !prev);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const alignmentClasses = align === 'right' ? 'right-0' : 'left-0';
  const originClass = align === 'right' ? 'origin-top-right' : 'origin-top-left';

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div onClick={toggleOpen} aria-haspopup="true" aria-expanded={isOpen}>
        {trigger}
      </div>
      {isOpen && (
        <div
          className={`${originClass} absolute ${alignmentClasses} mt-2 ${width} rounded-md shadow-lg bg-white dark:bg-slate-700 ring-1 ring-black ring-opacity-5 dark:ring-white dark:ring-opacity-10 focus:outline-none z-dropdown`}
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="menu-button"
        >
          <div className="py-1" role="none">
            {children}
          </div>
        </div>
      )}
    </div>
  );
};

interface DropdownItemProps {
    children: React.ReactNode;
    onClick?: () => void;
    className?: string;
}

export const DropdownItem: React.FC<DropdownItemProps> = ({ children, onClick, className = '' }) => {
    const baseClasses = 'flex items-center w-full text-left px-4 py-2 text-sm text-gray-800 dark:text-white';
    const interactiveClasses = 'hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors duration-150 ease-in-out';

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                className={`${baseClasses} ${interactiveClasses} ${className}`}
                role="menuitem"
            >
                {children}
            </button>
        );
    }

    return (
        <div
            className={`${baseClasses} ${interactiveClasses} ${className}`}
            role="menuitem"
        >
            {children}
        </div>
    );
};

export default Dropdown;
