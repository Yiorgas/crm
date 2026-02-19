
import * as React from 'react';
import DynamicIcon from '../components/icons';
import ArchitecturePage from './ArchitecturePage';
import DatabaseSchemaPage from './DatabaseSchemaPage';
import DataViewerPage from './DataViewerPage';
import VisualArchitecturePage from './VisualArchitecturePage';

type BackendTabId = 'architecture' | 'schema' | 'data' | 'visual';

const BackendPage: React.FC = () => {
  const [activeTab, setActiveTab] = React.useState<BackendTabId>('architecture');

  const renderContent = () => {
    switch (activeTab) {
      case 'architecture':
        return <ArchitecturePage />;
      case 'schema':
        return <DatabaseSchemaPage />;
      case 'data':
        return <DataViewerPage />;
      case 'visual':
        return <VisualArchitecturePage />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
       <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md border-l-4 border-indigo-500">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-2">
             <div className="flex items-center space-x-3">
                 <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                    <DynamicIcon name="ServerStackIcon" className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                 </div>
                 <div>
                    <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Бэкенд и Архитектура</h2>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
                        Центр технического управления. Схема данных, документация API и инструменты отладки.
                    </p>
                 </div>
             </div>
             <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-200 border border-amber-200 dark:border-amber-800">
                <span className="w-2 h-2 rounded-full bg-amber-500 mr-2 animate-pulse"></span>
                Mode: Client-Side Simulation
             </span>
          </div>
      </div>

      <div className="border-b border-gray-200 dark:border-dark-border">
        <nav className="-mb-px flex space-x-4 overflow-x-auto" aria-label="Backend Tabs">
          <button
            onClick={() => setActiveTab('architecture')}
            className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150 flex items-center space-x-2
              ${activeTab === 'architecture'
                ? 'border-teal-custom text-teal-custom'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
              }`}
          >
            <DynamicIcon name="CodeBracketIcon" className="w-4 h-4" />
            <span>Архитектура</span>
          </button>
          <button
            onClick={() => setActiveTab('schema')}
            className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150 flex items-center space-x-2
              ${activeTab === 'schema'
                ? 'border-teal-custom text-teal-custom'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
              }`}
          >
            <DynamicIcon name="DatabaseIcon" className="w-4 h-4" />
            <span>Схема БД</span>
          </button>
          <button
            onClick={() => setActiveTab('data')}
            className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150 flex items-center space-x-2
              ${activeTab === 'data'
                ? 'border-teal-custom text-teal-custom'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
              }`}
          >
            <DynamicIcon name="TableCellsIcon" className="w-4 h-4" />
            <span>Данные (Raw)</span>
          </button>
           <button
            onClick={() => setActiveTab('visual')}
            className={`whitespace-nowrap py-3 px-4 border-b-2 font-medium text-sm focus:outline-none transition-colors duration-150 flex items-center space-x-2
              ${activeTab === 'visual'
                ? 'border-teal-custom text-teal-custom'
                : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'
              }`}
          >
            <DynamicIcon name="ShareIcon" className="w-4 h-4" />
            <span>Схема потоков</span>
          </button>
        </nav>
      </div>
      
      <div className="animate-fade-in">
        {renderContent()}
      </div>
    </div>
  );
};

export default BackendPage;
