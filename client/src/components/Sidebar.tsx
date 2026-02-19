
import * as React from 'react';
import { NavLink, Link } from 'react-router-dom';
import DynamicIcon from './icons';
import { NavItemType } from '../types';
import { useAuth } from '../contexts/AuthContext';

interface SidebarProps {
  navItems: NavItemType[];
  accountLinks: NavItemType[];
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  isStatic: boolean; // true = always expanded on desktop (Dashboard), false = mini/expandable (Inner pages)
}

const Sidebar: React.FC<SidebarProps> = ({ navItems, accountLinks, isOpen, setIsOpen, isStatic }) => {
  const sidebarRef = React.useRef<HTMLDivElement>(null);
  const { companyName, companyLogo, compactMode } = useAuth();

  // Determine if sidebar is expanded on desktop
  const isExpandedDesktop = isStatic || isOpen;

  // Close sidebar on link click (only for mobile overlay mode)
  const handleLinkClick = () => {
    if (window.innerWidth < 1024) { 
        setIsOpen(false);
    }
  };

  const renderLogo = () => {
      // If collapsed on desktop, show simplified logo logic (icon only) is handled by hiding text container
      if (companyLogo) {
          // Increased height from h-8 to h-12 for better visibility of custom logos
          // Added mx-auto to ensure image is centered in the Link container
          return <img src={companyLogo} alt={companyName} className={`h-12 w-auto object-contain mx-auto transition-all duration-300 ${!isExpandedDesktop ? 'lg:max-w-[40px]' : 'max-w-[200px]'}`} />;
      }
      
      const parts = companyName.split(' ');
      const first = parts[0];
      const rest = parts.slice(1).join(' ');

      return (
        <>
            {/* Text part - hidden when collapsed on desktop */}
            <div className={`flex items-baseline overflow-hidden transition-all duration-300 ${!isExpandedDesktop ? 'lg:w-0 lg:opacity-0' : 'w-auto opacity-100'}`}>
                <span className="text-2xl font-extrabold text-gray-800 dark:text-slate-200 tracking-tighter whitespace-nowrap">{first}</span>
                {rest && <span className="text-2xl font-light text-gray-600 dark:text-slate-400 tracking-tight ml-1 whitespace-nowrap">{rest}</span>}
            </div>
            
            {/* Icon part - always visible */}
            <div className={`relative w-7 h-7 flex items-center justify-center shrink-0 transition-all duration-300 ${!isExpandedDesktop ? 'lg:ml-0' : 'ml-1.5'}`}>
                <div className="absolute w-6 h-6 bg-gradient-to-br from-sky-400 to-teal-500 rounded-md">
                    <div className="absolute inset-px bg-white dark:bg-dark-card-bg rounded-[5px] flex items-center justify-center">
                        <div className="w-2.5 h-2.5 border border-sky-500 rounded-sm"></div>
                    </div>
                </div>
                <div className="absolute w-2 h-2 border border-sky-400 rounded-sm -top-0.5 -right-0.5"></div>
                <div className="absolute w-2 h-2 border border-teal-500 rounded-sm -bottom-0.5 -left-0.5"></div>
            </div>
        </>
      );
  };

  // Compact mode style adjustments
  const linkPadding = compactMode ? 'py-2' : 'py-3';
  const linkTextSize = compactMode ? 'text-xs' : 'text-sm';
  const iconSize = compactMode ? 'w-5 h-5' : 'w-6 h-6'; // Slightly larger icons generally for better visibility

  return (
    <>
      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-gray-900 bg-opacity-50 z-overlay transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      ></div>

      {/* Sidebar Container */}
      <div
        ref={sidebarRef}
        className={`
            fixed inset-y-0 left-0 z-sidebar flex flex-col bg-card-bg dark:bg-dark-card-bg border-r border-gray-200 dark:border-dark-border shadow-lg transition-all duration-300 ease-in-out
            lg:static lg:shadow-none lg:translate-x-0
            ${isOpen ? 'translate-x-0' : '-translate-x-full'}
            ${isExpandedDesktop ? 'lg:w-64' : 'lg:w-20'}
        `}
      >
        {/* Logo Section - CENTERED */}
        <div className={`flex items-center h-16 border-b border-gray-200 dark:border-dark-border transition-all duration-300 justify-center px-4`}>
          <Link to="/" className="flex items-center justify-center w-full" aria-label="На главную" onClick={handleLinkClick}>
              {renderLogo()}
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-grow p-3 space-y-1 overflow-y-auto overflow-x-hidden custom-scrollbar">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              onClick={handleLinkClick}
              end={item.path === '/'}
              title={!isExpandedDesktop ? item.name : ''} // Show native tooltip when collapsed
              className={({ isActive }) =>
                `group flex items-center rounded-lg transition-all duration-200 ease-in-out font-medium whitespace-nowrap ${linkPadding} ${linkTextSize}
                ${!isExpandedDesktop ? 'justify-center lg:px-0' : 'px-3 space-x-3'}
                ${isActive 
                    ? 'bg-teal-custom text-white shadow-md' 
                    : 'text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-text-main dark:hover:text-dark-text-main'
                }`
              }
            >
              {({ isActive }) => (
                <>
                    <DynamicIcon name={item.icon} className={`${iconSize} flex-shrink-0 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600 dark:text-slate-500 dark:group-hover:text-slate-300'}`} />
                    <span className={`transition-all duration-300 overflow-hidden ${!isExpandedDesktop ? 'lg:w-0 lg:opacity-0' : 'w-auto opacity-100'}`}>
                        {item.name}
                    </span>
                </>
              )}
            </NavLink>
          ))}
          
          <div className="pt-4 mt-3 border-t border-gray-200 dark:border-dark-border">
            <h3 className={`px-3 text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase tracking-wider mb-2 transition-all duration-300 overflow-hidden whitespace-nowrap ${!isExpandedDesktop ? 'lg:opacity-0 lg:h-0 lg:mb-0' : 'opacity-100'}`}>
                Учетная запись
            </h3>
            {accountLinks.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={handleLinkClick}
                title={!isExpandedDesktop ? item.name : ''}
                className={({ isActive }) =>
                    `group flex items-center rounded-lg transition-all duration-200 ease-in-out font-medium whitespace-nowrap ${linkPadding} ${linkTextSize}
                    ${!isExpandedDesktop ? 'justify-center lg:px-0' : 'px-3 space-x-3'}
                    ${isActive 
                        ? 'bg-teal-custom text-white shadow-md' 
                        : 'text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-slate-800 hover:text-text-main dark:hover:text-dark-text-main'
                    }`
                }
              >
               {({ isActive }) => (
                <>
                    <DynamicIcon name={item.icon} className={`${iconSize} flex-shrink-0 transition-colors ${isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600 dark:text-slate-500 dark:group-hover:text-slate-300'}`} />
                    <span className={`transition-all duration-300 overflow-hidden ${!isExpandedDesktop ? 'lg:w-0 lg:opacity-0' : 'w-auto opacity-100'}`}>
                        {item.name}
                    </span>
                </>
              )}
              </NavLink>
            ))}
          </div>
        </nav>

        {/* Help Box - Hide completely when collapsed */}
        <div className={`p-4 mt-auto transition-all duration-300 overflow-hidden ${!isExpandedDesktop ? 'lg:h-0 lg:p-0 lg:opacity-0' : 'opacity-100'}`}>
          <div className="bg-teal-custom text-white p-4 rounded-lg shadow-md">
            <div className="flex items-center space-x-2.5 mb-2">
              <DynamicIcon name="HelpIcon" className="w-6 h-6" />
              <h4 className="font-semibold text-base">Нужна помощь?</h4>
            </div>
            <p className="text-sm mb-3 opacity-90">Обратитесь к документации</p>
            <Link 
              to="/docs" 
              onClick={handleLinkClick}
              className="w-full bg-white text-teal-custom font-semibold py-2.5 px-4 rounded-md hover:bg-gray-100 transition-colors duration-150 ease-in-out flex items-center justify-center relative text-sm"
            >
              <DynamicIcon name="DocumentationIcon" className="w-5 h-5 mr-2" />
              ДОКУМЕНТАЦИЯ
            </Link>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
