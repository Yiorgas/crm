import * as React from 'react';
import DynamicIcon from '../components/icons';
import { useDocsLogic } from '../hooks/useDocsLogic';

const DocsPage: React.FC = () => {
    const {
        activeSectionId,
        isMobileMenuOpen,
        activeSection,
        docsSections,
        handleMenuClick,
        toggleMobileMenu
    } = useDocsLogic();

    return (
        <div className="flex flex-col lg:flex-row h-[calc(100vh-140px)] gap-6">
            {/* Sidebar Navigation */}
            <div className="w-full lg:w-72 flex-shrink-0 bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-md border border-gray-200 dark:border-dark-border overflow-hidden flex flex-col transition-all">
                {/* Header / Mobile Toggle */}
                <div
                    className="p-4 border-b border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-slate-800 flex justify-between items-center cursor-pointer lg:cursor-default"
                    onClick={toggleMobileMenu}
                >
                    <h3 className="font-bold text-text-main dark:text-dark-text-main flex items-center text-lg">
                        <DynamicIcon name="BookOpenIcon" className="w-6 h-6 mr-2 text-teal-custom" />
                        Документация
                    </h3>
                    <div className="lg:hidden text-gray-500">
                        <DynamicIcon name={isMobileMenuOpen ? "ChevronUpIcon" : "ChevronDownIcon"} className="w-5 h-5" />
                    </div>
                </div>

                {/* Navigation List - Collapsible on Mobile */}
                <nav className={`p-2 space-y-1 overflow-y-auto flex-grow ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block transition-all duration-300`}>
                    {docsSections.map(section => (
                        <button
                            key={section.id}
                            onClick={() => handleMenuClick(section.id)}
                            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-sm transition-all duration-200 font-medium
                                ${activeSectionId === section.id
                                    ? 'bg-teal-custom text-white shadow-md transform scale-[1.02]'
                                    : 'text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-teal-custom'
                                }`}
                        >
                            <DynamicIcon name={section.icon} className={`w-5 h-5 flex-shrink-0 ${activeSectionId === section.id ? 'text-white' : 'text-gray-400'}`} />
                            <span>{section.title}</span>
                        </button>
                    ))}
                </nav>

                {/* Footer */}
                <div className={`p-4 border-t border-gray-200 dark:border-dark-border bg-gray-50 dark:bg-slate-800 ${isMobileMenuOpen ? 'block' : 'hidden'} lg:block`}>
                    <p className="text-xs text-center text-gray-500">Версия документации: 1.7</p>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-md border border-gray-200 dark:border-dark-border flex flex-col overflow-hidden relative">
                <div className="flex-1 overflow-y-auto p-6 lg:p-10 scroll-smooth">
                    <div className="max-w-5xl mx-auto animate-fade-in pb-20">
                        {/* Header */}
                        <div className="flex items-center space-x-4 mb-8 pb-6 border-b border-gray-100 dark:border-dark-border">
                            <div className="p-3 bg-teal-50 dark:bg-teal-900/30 rounded-xl shadow-sm">
                                <DynamicIcon name={activeSection.icon} className="w-10 h-10 text-teal-custom" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-extrabold text-text-main dark:text-dark-text-main tracking-tight">{activeSection.title}</h1>
                                <p className="text-text-secondary dark:text-dark-text-secondary mt-1">Руководство пользователя</p>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="prose dark:prose-invert max-w-none text-text-main dark:text-dark-text-main leading-relaxed">
                            {activeSection.content}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DocsPage;
