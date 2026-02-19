
import * as React from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import Layout from '@/components/Layout';
import DynamicIcon from '@/components/icons';
import { SpecialistRole } from '@/types';
import { useAuth } from '@/contexts/AuthContext';
import { navItems, accountLinks } from '@/config/navigation';
import ProtectedRoute from '@/components/ProtectedRoute';

// Eager load Login Page as it's the entry point for unauthenticated users
import LoginPage from '@/pages/LoginPage';

// Lazy load other pages to reduce initial bundle size
const DashboardPage = React.lazy(() => import('@/pages/DashboardPage'));
const RequestsPage = React.lazy(() => import('@/pages/RequestsPage'));
const EquipmentPage = React.lazy(() => import('@/pages/EquipmentPage'));
const ConsumablesPage = React.lazy(() => import('@/pages/ConsumablesPage'));
const MaintenancePage = React.lazy(() => import('@/pages/MaintenancePage'));
const NetworkMapPage = React.lazy(() => import('@/pages/NetworkMapPage'));
const ReportsPage = React.lazy(() => import('@/pages/ReportsPage'));
const InitiatorsPage = React.lazy(() => import('@/pages/InitiatorsPage'));
const InstructionsPage = React.lazy(() => import('@/pages/InstructionsPage'));
const BackendPage = React.lazy(() => import('@/pages/BackendPage'));
const SettingsPage = React.lazy(() => import('@/pages/SettingsPage'));
const ProfilePage = React.lazy(() => import('@/pages/ProfilePage'));
const DocsPage = React.lazy(() => import('@/pages/DocsPage'));
const DataViewerPage = React.lazy(() => import('@/pages/DataViewerPage'));
const ArchitecturePage = React.lazy(() => import('@/pages/ArchitecturePage'));
const DatabaseSchemaPage = React.lazy(() => import('@/pages/DatabaseSchemaPage'));
const VisualArchitecturePage = React.lazy(() => import('@/pages/VisualArchitecturePage'));


const PlaceholderPage: React.FC<{ title: string; message?: string }> = ({ title, message }) => (
  <div className="p-10 bg-card-bg rounded-lg shadow-md text-center border border-dashed border-gray-300">
    <h1 className="text-2xl font-semibold text-text-main mb-4">{title}</h1>
    <p className="text-text-secondary mb-8">
      {message || 'Эта страница или раздел находится в разработке.'}
    </p>
    <DynamicIcon name="SettingsIcon" className="w-20 h-20 text-gray-300 mx-auto" />
  </div>
);

const PageLoader: React.FC = () => (
  <div className="flex items-center justify-center h-[calc(100vh-150px)]">
    <div className="flex flex-col items-center">
      <DynamicIcon name="CogIcon" className="w-12 h-12 text-teal-custom animate-spin mb-4" />
      <p className="text-text-secondary dark:text-dark-text-secondary text-sm font-medium">Загрузка модуля...</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const { isAuthenticated, specialist, guestVisibilityConfig } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Effect to handle navigation based on auth status
  React.useEffect(() => {
    const currentPath = location.pathname;

    if (!isAuthenticated && currentPath !== '/login') {
      navigate('/login', { replace: true });
    } else if (isAuthenticated && currentPath === '/login') {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, location.pathname, navigate]);


  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // Filter navigation based on role and config for the sidebar
  const specialistRole = specialist?.specialist_role || null;
  const visibleNavItems = specialistRole === SpecialistRole.Guest
    ? navItems.filter(item => guestVisibilityConfig[item.path] === true)
    : navItems;

  const visibleAccountLinks = specialistRole === SpecialistRole.Guest
    ? accountLinks.filter(item => guestVisibilityConfig[item.path] === true)
    : accountLinks;

  return (
    <Layout navItems={visibleNavItems} accountLinks={visibleAccountLinks}>
      <React.Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes (Authenticated but accessible to all) */}
          <Route path="/" element={<ProtectedRoute routePath="/"><DashboardPage /></ProtectedRoute>} />

          {/* Protected Routes (Role based visibility) */}
          <Route path="/requests" element={<ProtectedRoute routePath="/requests"><RequestsPage /></ProtectedRoute>} />
          <Route path="/equipment" element={<ProtectedRoute routePath="/equipment"><EquipmentPage /></ProtectedRoute>} />
          <Route path="/consumables" element={<ProtectedRoute routePath="/consumables"><ConsumablesPage /></ProtectedRoute>} />
          <Route path="/maintenance" element={<ProtectedRoute routePath="/maintenance"><MaintenancePage /></ProtectedRoute>} />
          <Route path="/network-map" element={<ProtectedRoute routePath="/network-map"><NetworkMapPage /></ProtectedRoute>} />
          <Route path="/reports" element={<ProtectedRoute routePath="/reports"><ReportsPage /></ProtectedRoute>} />
          <Route path="/initiators" element={<ProtectedRoute routePath="/initiators"><InitiatorsPage /></ProtectedRoute>} />
          <Route path="/instructions" element={<ProtectedRoute routePath="/instructions"><InstructionsPage /></ProtectedRoute>} />

          {/* Developer / Admin Routes */}
          <Route path="/backend" element={<ProtectedRoute routePath="/backend"><BackendPage /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute routePath="/settings"><SettingsPage /></ProtectedRoute>} />

          {/* Account Routes */}
          <Route path="/profile" element={<ProtectedRoute routePath="/profile"><ProfilePage /></ProtectedRoute>} />
          <Route path="/docs" element={<ProtectedRoute routePath="/docs"><DocsPage /></ProtectedRoute>} />

          {/* Sub-routes often used in Backend Page but can be accessed directly */}
          <Route path="/architecture" element={<ProtectedRoute routePath="/architecture"><ArchitecturePage /></ProtectedRoute>} />
          <Route path="/database" element={<ProtectedRoute routePath="/database"><DatabaseSchemaPage /></ProtectedRoute>} />
          <Route path="/database-data" element={<ProtectedRoute routePath="/database-data"><DataViewerPage /></ProtectedRoute>} />

          <Route path="*" element={<PlaceholderPage title="404 - Страница не найдена" message="Запрошенная страница не существует." />} />
        </Routes>
      </React.Suspense>
    </Layout>
  );
};

export default App;
