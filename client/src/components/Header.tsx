
import * as React from 'react';
import DynamicIcon from './icons';
import { useLocation, Link } from 'react-router-dom';
import Dropdown, { DropdownItem } from './Dropdown';
import { useAuth } from '../contexts/AuthContext';
import { pathMap } from '../config/navigation';
import { getAuthUrl } from '../utils/helpers';
import NotificationMenu from './NotificationMenu';
import GlobalSearch from './GlobalSearch';

interface HeaderProps {
  onMenuClick: () => void;
  showMenuButton?: boolean; // Prop to force show menu button on desktop
}

const Header: React.FC<HeaderProps> = ({ onMenuClick, showMenuButton = false }) => {
  const location = useLocation();
  const { specialist, logout } = useAuth();

  // Determine current page configuration, default to home
  const currentPathConfig = pathMap[location.pathname] || pathMap['/'];
  const { title: pageTitle, parent: parentPath } = currentPathConfig;

  // Button visibility class: 
  // If showMenuButton is true (on non-dashboard pages), remove lg:hidden constraint.
  const menuButtonClass = `p-2 -ml-2 mr-2 rounded-md text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-dark-hover-bg transition-colors ${showMenuButton ? '' : 'lg:hidden'}`;

  return (
    <header className="bg-card-bg dark:bg-dark-card-bg border-b border-gray-200 dark:border-dark-border z-header relative">
      <div className="px-4 sm:px-6 py-3 flex items-center justify-between h-16">

        {/* Left Side: Hamburger & Breadcrumbs */}
        <div className="flex items-center flex-shrink-0">
          {/* Hamburger Menu Button */}
          <button
            onClick={onMenuClick}
            className={menuButtonClass}
            aria-label="Открыть меню"
          >
            <DynamicIcon name="Bars3Icon" className="w-6 h-6" />
          </button>

          {/* Breadcrumbs - Hidden on very small screens if search is active (responsive logic handled by flex) */}
          <div className="hidden sm:block">
            <span className="text-sm text-text-secondary dark:text-dark-text-secondary">{parentPath} / </span>
            <span className="text-sm text-text-main dark:text-dark-text-main font-semibold">{pageTitle}</span>
          </div>
        </div>

        {/* Center: Global Search */}
        <div className="flex-grow flex justify-center px-2">
          <GlobalSearch />
        </div>

        {/* Right Side: Actions, User Menu */}
        <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
          {/* Action Icons */}
          <div className="flex items-center space-x-1">
            <Link to="/settings" className="p-2 rounded-full text-text-secondary dark:text-dark-text-secondary hover:text-teal-custom hover:bg-gray-100 dark:hover:bg-dark-hover-bg transition-colors" aria-label="Настройки">
              <DynamicIcon name="CogIcon" className="w-5 h-5" />
            </Link>
            <NotificationMenu />
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-gray-200 dark:bg-dark-border hidden sm:block"></div>

          {/* User Menu Dropdown */}
          <Dropdown
            align="right"
            width="w-56"
            trigger={
              <button className="flex items-center space-x-2 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-dark-hover-bg transition-colors" aria-label="Открыть меню специалиста">
                <img
                  src={getAuthUrl(specialist?.specialist_avatar_url) || "https://picsum.photos/seed/user1/40/40"}
                  alt="User Avatar"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="text-text-main dark:text-dark-text-main text-sm font-medium hidden md:inline">{specialist?.specialist_name || 'Специалист'}</span>
                <DynamicIcon name="ChevronDownIcon" className="w-4 h-4 text-text-secondary dark:text-dark-text-secondary hidden md:inline" />
              </button>
            }
          >
            <div className="px-4 py-3 border-b border-gray-100 dark:border-slate-600">
              <p className="text-sm font-semibold text-text-main dark:text-dark-text-main">{specialist?.specialist_name}</p>
              <p className="text-xs text-text-secondary dark:text-dark-text-secondary truncate">{specialist?.specialist_email}</p>
            </div>
            <Link to="/profile">
              <DropdownItem className="text-text-main dark:text-dark-text-main">
                <DynamicIcon name="ProfileIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />
                <span>Профиль</span>
              </DropdownItem>
            </Link>
            <Link to="/settings">
              <DropdownItem className="text-text-main dark:text-dark-text-main">
                <DynamicIcon name="SettingsIcon" className="w-4 h-4 mr-2 text-gray-500 dark:text-slate-400" />
                <span>Настройки</span>
              </DropdownItem>
            </Link>
            <div className="border-t border-gray-100 dark:border-slate-600"></div>
            <DropdownItem onClick={logout} className="text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-500">
              <DynamicIcon name="LogoutIcon" className="w-4 h-4 mr-2" />
              <span>Выход</span>
            </DropdownItem>
          </Dropdown>
        </div>
      </div>
    </header>
  );
};

export default Header;
