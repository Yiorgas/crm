
import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import DynamicIcon from '../components/icons';
import { SpecialistRole, SettingsTab } from '../types';
import { useAuth } from '../contexts/AuthContext';

// Import new modular setting components
import SpecialistsSettings from '../components/settings/SpecialistsSettings';
import DirectoriesSettings from '../components/settings/DirectoriesSettings';
import SystemSettings from '../components/settings/SystemSettings';
import NotificationsSettings from '../components/settings/NotificationsSettings';
import IntegrationsSettings from '../components/settings/IntegrationsSettings';
import AppearanceSettings from '../components/settings/AppearanceSettings';

const ALL_TABS: SettingsTab[] = [
  { id: 'specialists', label: 'Специалисты' },
  { id: 'directories', label: 'Справочники' },
  { id: 'system', label: 'Система' },
  { id: 'notifications', label: 'Уведомления' },
  { id: 'integrations', label: 'Интеграции' },
  { id: 'appearance', label: 'Внешний вид' },
];


const SettingsPage: React.FC = () => {
  const { specialist } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const userRole = specialist?.specialist_role || null;
  const [activeMainTab, setActiveMainTab] = React.useState<string>(searchParams.get('tab') || 'specialists');

  const isGuest = userRole === SpecialistRole.Guest;
  const isAdmin = userRole === SpecialistRole.Administrator;

  // Filter tabs based on role
  const mainTabs = React.useMemo(() => {
    if (isAdmin) return ALL_TABS;
    // Managers can see Specialists and Directories
    if (userRole === SpecialistRole.Manager) {
      return ALL_TABS.filter(t => ['specialists', 'directories'].includes(t.id));
    }
    // Others (Specialist) might only see Appearance (or nothing if Guest)
    return ALL_TABS.filter(t => ['appearance'].includes(t.id));
  }, [userRole, isAdmin]);

  // Sync tab from URL if changed externally
  React.useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab && tab !== activeMainTab && mainTabs.some(t => t.id === tab)) {
      setActiveMainTab(tab);
    } else if (!mainTabs.some(t => t.id === activeMainTab)) {
      // Current tab is not allowed, switch to first allowed
      if (mainTabs.length > 0) {
        setActiveMainTab(mainTabs[0].id);
      }
    }
  }, [searchParams, mainTabs, activeMainTab]);

  const handleTabChange = (tabId: string) => {
    setActiveMainTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };

  const renderContent = () => {
    if (isGuest) {
      return (
        <div className="text-center py-10">
          <DynamicIcon name="ExclamationTriangleIcon" className="w-12 h-12 mx-auto text-yellow-400" />
          <h3 className="mt-2 text-lg font-medium text-text-main dark:text-dark-text-main">Доступ ограничен</h3>
          <p className="mt-1 text-sm text-text-secondary dark:text-dark-text-secondary">У вас нет прав для доступа к этому разделу.</p>
        </div>
      );
    }

    switch (activeMainTab) {
      case 'specialists': return <SpecialistsSettings />;
      case 'directories': return <DirectoriesSettings />;
      case 'system': return <SystemSettings />;
      case 'notifications': return <NotificationsSettings />;
      case 'integrations': return <IntegrationsSettings />;
      case 'appearance': return <AppearanceSettings />;
      default:
        return (
          <div className="text-center py-10">
            <DynamicIcon name="SettingsIcon" className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
            <h3 className="mt-2 text-lg font-medium text-text-main dark:text-dark-text-main">Раздел в разработке</h3>
            <p className="mt-1 text-sm text-text-secondary dark:text-dark-text-secondary">Эта функциональность скоро появится.</p>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Настройки системы</h2>
        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">Управление пользователями, справочниками, системными интеграциями и внешним видом.</p>
      </div>

      <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
        <div className="border-b border-gray-200 dark:border-dark-border mb-6">
          <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Tabs">
            {mainTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150
                            ${activeMainTab === tab.id
                    ? 'border-teal-custom text-teal-custom'
                    : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
        {renderContent()}
      </div>
    </div>
  );
};

export default SettingsPage;
