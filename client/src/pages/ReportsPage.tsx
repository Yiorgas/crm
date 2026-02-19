import * as React from 'react';
import DynamicIcon from '../components/icons';
import ReportConstructor from '../components/reports/ReportConstructor';
import AnalyticsDashboard from '../components/reports/AnalyticsDashboard';

type ReportTabId = 'constructor' | 'analytics';

const ReportsPage: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<ReportTabId>('constructor');

  const renderContent = () => {
    switch (activeTab) {
      case 'constructor':
        return <ReportConstructor />;
      case 'analytics':
        return <AnalyticsDashboard />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
       <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Отчеты и аналитика</h2>
          <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
              Генерация пользовательских отчетов и просмотр аналитических дашбордов.
          </p>
      </div>

      <div className="border-b border-gray-200 dark:border-dark-border">
        <nav className="-mb-px flex space-x-1 sm:space-x-4 overflow-x-auto" aria-label="Report Tabs">
          <button
            onClick={() => setActiveTab('constructor')}
            className={`whitespace-nowrap py-3 px-3 sm:px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150 flex items-center space-x-2
              ${activeTab === 'constructor'
                ? 'border-teal-custom text-teal-custom'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
              }`}
          >
            <DynamicIcon name="DocumentDuplicateIcon" className="w-5 h-5" />
            <span>Конструктор отчетов</span>
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`whitespace-nowrap py-3 px-3 sm:px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150 flex items-center space-x-2
              ${activeTab === 'analytics'
                ? 'border-teal-custom text-teal-custom'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
              }`}
          >
            <DynamicIcon name="ChartBarIcon" className="w-5 h-5" />
            <span>Аналитика</span>
          </button>
        </nav>
      </div>
      
      <div>
        {renderContent()}
      </div>
    </div>
  );
};

export default ReportsPage;