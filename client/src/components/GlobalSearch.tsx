
import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import DynamicIcon, { IconName } from './icons';
import { useDebounce } from '../utils/hooks';
import * as api from '../services/api';
import { SearchResultItem } from '../services/api/misc.api';

const GlobalSearch: React.FC = () => {
    const [query, setQuery] = React.useState('');
    const [results, setResults] = React.useState<SearchResultItem[]>([]);
    const [isOpen, setIsOpen] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const [isMobileExpanded, setIsMobileExpanded] = React.useState(false);
    
    const containerRef = React.useRef<HTMLDivElement>(null);
    const mobileInputRef = React.useRef<HTMLInputElement>(null);
    const navigate = useNavigate();

    const debouncedQuery = useDebounce(query, 300);

    React.useEffect(() => {
        const performSearch = async () => {
            if (debouncedQuery.length < 2) {
                setResults([]);
                return;
            }
            setIsLoading(true);
            try {
                const data = await api.globalSearch(debouncedQuery);
                setResults(data);
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        performSearch();
    }, [debouncedQuery]);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                // On desktop, we don't close the search bar, just the results
                // On mobile, if expanded and click outside, we might want to close, 
                // but let's leave the 'X' button as the primary close method for better UX.
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Focus input when mobile mode expands
    React.useEffect(() => {
        if (isMobileExpanded && mobileInputRef.current) {
            mobileInputRef.current.focus();
        }
    }, [isMobileExpanded]);

    const handleFocus = () => {
        if (query.length >= 2) setIsOpen(true);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        if (e.target.value.length >= 2) setIsOpen(true);
        else setIsOpen(false);
    };

    const handleSelect = (item: SearchResultItem) => {
        navigate(item.link);
        setIsOpen(false);
        setQuery('');
        setIsMobileExpanded(false);
    };

    const handleMobileClose = () => {
        setIsMobileExpanded(false);
        setQuery('');
        setIsOpen(false);
    }

    const getIconForType = (type: string): IconName => {
        switch (type) {
            case 'request': return 'RequestsIcon';
            case 'equipment': return 'EquipmentIcon';
            case 'specialist': return 'UserCircleIcon';
            case 'consumable': return 'ConsumablesIcon';
            default: return 'SearchIcon';
        }
    };

    // Render logic for results dropdown (reused for both modes)
    const renderResults = () => {
        if (!isOpen || (results.length === 0 && query.length < 2)) return null;
        
        return (
            <div className="absolute mt-1 w-full bg-white dark:bg-dark-card-bg rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5 overflow-hidden border border-gray-100 dark:border-dark-border top-full left-0">
                {results.length > 0 ? (
                    <ul className="max-h-96 overflow-y-auto">
                        {results.map((item) => (
                            <li key={`${item.type}-${item.id}`}>
                                <button
                                    onClick={() => handleSelect(item)}
                                    className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors flex items-center"
                                >
                                    <div className="flex-shrink-0 mr-3">
                                        <div className="p-2 bg-gray-100 dark:bg-slate-600 rounded-full">
                                            <DynamicIcon name={getIconForType(item.type)} className="h-4 w-4 text-gray-500 dark:text-gray-300" />
                                        </div>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-medium text-text-main dark:text-dark-text-main truncate">{item.title}</p>
                                        <p className="text-xs text-text-secondary dark:text-dark-text-secondary truncate">{item.subtitle}</p>
                                    </div>
                                </button>
                            </li>
                        ))}
                    </ul>
                ) : (
                    !isLoading && (
                        <div className="px-4 py-3 text-sm text-text-secondary dark:text-dark-text-secondary text-center">
                            Ничего не найдено
                        </div>
                    )
                )}
            </div>
        );
    }

    return (
        <div ref={containerRef} className="w-full max-w-md mx-auto sm:mx-4">
            {/* Desktop View (Visible on md+) */}
            <div className="relative hidden md:block">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DynamicIcon name="SearchIcon" className="h-5 w-5 text-gray-400" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-dark-border rounded-lg leading-5 bg-gray-50 dark:bg-dark-hover-bg text-text-main dark:text-dark-text-main placeholder-gray-500 focus:outline-none focus:bg-white dark:focus:bg-dark-card-bg focus:ring-1 focus:ring-teal-custom focus:border-teal-custom sm:text-sm transition-colors duration-150 ease-in-out"
                    placeholder="Поиск (заявки, активы, люди)..."
                    value={query}
                    onChange={handleChange}
                    onFocus={handleFocus}
                />
                {isLoading && (
                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                        <DynamicIcon name="CogIcon" className="h-4 w-4 text-teal-custom animate-spin" />
                    </div>
                )}
                {renderResults()}
            </div>

            {/* Mobile View Trigger (Visible on small screens) */}
            <button 
                className="md:hidden p-2 text-text-secondary dark:text-dark-text-secondary hover:text-teal-custom hover:bg-gray-100 dark:hover:bg-dark-hover-bg rounded-full transition-colors"
                onClick={() => setIsMobileExpanded(true)}
                aria-label="Поиск"
            >
                <DynamicIcon name="SearchIcon" className="w-6 h-6" />
            </button>

            {/* Mobile Expanded Overlay */}
            {isMobileExpanded && (
                <div className="absolute inset-0 bg-card-bg dark:bg-dark-card-bg z-modal flex items-center px-4 md:hidden animate-fade-in">
                    <div className="relative flex-grow">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DynamicIcon name="SearchIcon" className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            ref={mobileInputRef}
                            type="text"
                            className="block w-full pl-10 pr-10 py-2 border-none rounded-lg leading-5 bg-gray-100 dark:bg-dark-hover-bg text-text-main dark:text-dark-text-main placeholder-gray-500 focus:outline-none focus:ring-0 sm:text-sm"
                            placeholder="Поиск..."
                            value={query}
                            onChange={handleChange}
                        />
                        {isLoading && (
                            <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                                <DynamicIcon name="CogIcon" className="h-4 w-4 text-teal-custom animate-spin" />
                            </div>
                        )}
                        {/* Results in mobile mode are rendered absolutely below this input */}
                        {renderResults()}
                    </div>
                    <button 
                        onClick={handleMobileClose}
                        className="ml-3 p-2 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-full"
                    >
                        <DynamicIcon name="XMarkIcon" className="w-6 h-6" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;
