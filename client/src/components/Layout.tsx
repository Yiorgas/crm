
import * as React from 'react';
import { useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import Footer from './Footer';
import { NavItemType } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  navItems: NavItemType[];
  accountLinks: NavItemType[];
}

const Layout: React.FC<LayoutProps> = ({ children, navItems, accountLinks }) => {
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);
  const location = useLocation();

  // Check if we are on the dashboard (home) page
  const isDashboard = location.pathname === '/';

  // Auto-close sidebar when route changes on mobile
  // On desktop, we want to reset the state to collapsed (false) when navigating AWAY from dashboard, 
  // but if user manually opened it, we might want to keep it? 
  // For now, adhering to request: "transitions from main... it collapses".
  React.useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex h-screen bg-content-bg dark:bg-dark-content-bg font-sans overflow-hidden">
      {/* Sidebar is now part of the flex flow on desktop */}
      <Sidebar 
        navItems={navItems} 
        accountLinks={accountLinks} 
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
        isStatic={isDashboard} // Dashboard forces expanded state
      />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header 
            onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} // Toggle state
            showMenuButton={!isDashboard} // Show hamburger on desktop if not dashboard (to expand mini sidebar)
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-content-bg dark:bg-dark-content-bg p-4 sm:p-6 space-y-6">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  );
};

export default Layout;
