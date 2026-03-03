
import * as React from 'react';
import { CustomIcon, NetworkMapCategory, NetworkMapLibraryElement, LibraryItem } from '../../types/networkMapTypes';
import DynamicIcon, { IconName } from '../icons';
import StyledInput from '../forms/StyledInput';
import Dropdown, { DropdownItem } from '../Dropdown';
import Portal from '../Portal';
import ToggleSwitch from '../ToggleSwitch';
import ConfirmModal from '../ConfirmModal';
import * as networkLibrary from '../../services/api/networkMapLibrary.api';
import { API_BASE_URL } from '../../services/api/client';

interface SidebarProps {
    onDragStart: (e: React.DragEvent, type: string) => void;
    customIcons: CustomIcon[];
    onAddCustomIcon: (icon: CustomIcon) => void;
    onRemoveCustomIcon: (id: string) => void;
    onLibraryItemAdded?: (item: LibraryItem) => void;
}

const MAX_FILE_SIZE = 500 * 1024; // 500KB

const NetworkMapSidebar: React.FC<SidebarProps> = ({ onDragStart, customIcons, onAddCustomIcon, onRemoveCustomIcon, onLibraryItemAdded }) => {
    const [searchTerm, setSearchTerm] = React.useState('');
    const [openCategory, setOpenCategory] = React.useState<string>('all');

    // DB-backed data
    const [categories, setCategories] = React.useState<NetworkMapCategory[]>([]);
    const [libraryElements, setLibraryElements] = React.useState<NetworkMapLibraryElement[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);

    // Upload Modal State
    const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);
    const [uploadFile, setUploadFile] = React.useState<File | null>(null);
    const [iconName, setIconName] = React.useState('');
    const [iconCategory, setIconCategory] = React.useState<string>('');
    const [iconHasPorts, setIconHasPorts] = React.useState(false);
    const [uploadError, setUploadError] = React.useState('');
    const [isSaving, setIsSaving] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    // Deletion state
    const [deletingIcon, setDeletingIcon] = React.useState<{ id: string, name: string } | null>(null);

    // Load categories and elements from DB
    React.useEffect(() => {
        const loadData = async () => {
            try {
                setIsLoading(true);
                const [cats, elems] = await Promise.all([
                    networkLibrary.getCategories(),
                    networkLibrary.getElements()
                ]);
                setCategories(cats);
                setLibraryElements(elems);
                if (cats.length > 0 && !iconCategory) {
                    setIconCategory(cats[0].id);
                }
            } catch (err) {
                console.error('Failed to load library data:', err);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    // Convert DB elements to LibraryItem format for drag compatibility
    const libraryItems: LibraryItem[] = React.useMemo(() => {
        return libraryElements.map(el => ({
            type: el.type_key,
            label: el.label,
            icon: el.icon || '',
            customIconUrl: el.custom_icon_url || undefined,
            category: el.category_slug,
            hasPorts: el.has_ports,
            defaultSize: { w: el.default_width, h: el.default_height },
        }));
    }, [libraryElements]);

    // Build category list for dropdown
    const categoryOptions = React.useMemo(() => {
        const opts: { key: string; label: string; icon?: IconName; color?: string }[] = [
            { key: 'all', label: 'Все категории', icon: 'QueueListIcon' },
        ];
        categories.forEach(cat => {
            opts.push({ key: cat.slug, label: cat.name, color: cat.color || '#3B82F6' });
        });
        // Keep 'custom' for legacy base64 icons
        if (customIcons.length > 0) {
            opts.push({ key: 'custom', label: 'Свои иконки', icon: 'UploadCloudIcon' });
        }
        return opts;
    }, [categories, customIcons.length]);

    const filteredItems = libraryItems.filter(item =>
        item.label.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (openCategory === 'all' || item.category === openCategory)
    );

    const filteredCustomIcons = customIcons.filter(icon =>
        icon.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (openCategory === 'all' || openCategory === 'custom')
    );

    const currentCategoryMeta = categoryOptions.find(c => c.key === openCategory) || categoryOptions[0];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > MAX_FILE_SIZE) {
                alert('Файл слишком большой. Максимальный размер 500KB.');
                return;
            }
            setUploadFile(file);
            setIconName(file.name.split('.')[0].slice(0, 20));
            setIsUploadModalOpen(true);
            setUploadError('');
            // Set default category based on currently open category
            let defaultCatId = categories[0]?.id;
            if (openCategory !== 'all' && openCategory !== 'custom') {
                const activeCat = categories.find(c => c.slug === openCategory);
                if (activeCat) defaultCatId = activeCat.id;
            }
            setIconCategory(defaultCatId || '');
        }
    };

    const handleSaveCustomIcon = async () => {
        if (!uploadFile || !iconName || !iconCategory) {
            setUploadError('Заполните все поля');
            return;
        }

        setIsSaving(true);
        setUploadError('');

        try {
            // Generate a unique type_key from name
            const typeKey = `custom_${iconName.toLowerCase().replace(/[^a-zа-я0-9]/gi, '_')}_${Date.now()}`;

            const formData = new FormData();
            formData.append('icon_file', uploadFile);
            formData.append('category_id', iconCategory);
            formData.append('type_key', typeKey);
            formData.append('label', iconName);
            formData.append('has_ports', String(iconHasPorts));
            formData.append('default_width', '60');
            formData.append('default_height', '60');

            const created = await networkLibrary.createElement(formData);

            // Switch to the category where the icon was added
            const cat = categories.find(c => c.id === iconCategory);

            const enrichedCreated = {
                ...created,
                category_slug: cat?.slug || 'plan'
            };

            // Add to local state immediately
            setLibraryElements(prev => [...prev, enrichedCreated]);

            // Notify parent to sync the duplicate state
            if (onLibraryItemAdded) {
                onLibraryItemAdded({
                    type: enrichedCreated.type_key,
                    label: enrichedCreated.label,
                    icon: enrichedCreated.icon || '',
                    customIconUrl: enrichedCreated.custom_icon_url || undefined,
                    category: enrichedCreated.category_slug,
                    hasPorts: enrichedCreated.has_ports,
                    defaultSize: { w: enrichedCreated.default_width, h: enrichedCreated.default_height },
                });
            }

            setIsUploadModalOpen(false);
            setUploadFile(null);
            setIconName('');

            // Finally, change view
            if (cat) setOpenCategory(cat.slug);
        } catch (err: any) {
            setUploadError(err.message || 'Ошибка при загрузке');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteCustomIcon = (e: React.MouseEvent, id: string, name: string) => {
        e.stopPropagation();
        setDeletingIcon({ id, name });
    }

    const confirmDeleteIcon = async () => {
        if (!deletingIcon) return;

        // Check if it's a DB element or legacy custom icon
        const isDbElement = libraryElements.some(el => el.type_key === deletingIcon.id || el.id === deletingIcon.id);
        if (isDbElement) {
            try {
                const dbEl = libraryElements.find(el => el.type_key === deletingIcon.id || el.id === deletingIcon.id);
                if (dbEl) {
                    await networkLibrary.deleteElement(dbEl.id);
                    setLibraryElements(prev => prev.filter(el => el.id !== dbEl.id));
                }
            } catch (err) {
                console.error('Failed to delete element:', err);
            }
        } else {
            onRemoveCustomIcon(deletingIcon.id);
        }
        setDeletingIcon(null);
    }

    const renderItemIcon = (item: LibraryItem) => {
        if (item.customIconUrl) {
            return (
                <div className="w-7 h-7 flex items-center justify-center">
                    <img src={item.customIconUrl} alt={item.label} className="w-full h-full object-contain" />
                </div>
            );
        }
        return <DynamicIcon name={item.icon as any} className="w-6 h-6 text-gray-600 dark:text-slate-400 group-hover:text-teal-custom transition-colors" />;
    };

    return (
        <div className="w-64 bg-white dark:bg-dark-card-bg border-r border-gray-200 dark:border-dark-border flex flex-col h-full shadow-lg z-10 flex-shrink-0">
            {/* Top Fixed Zone: Search + Category Selector */}
            <div className="flex-shrink-0 bg-white dark:bg-dark-card-bg z-20">
                <div className="p-4 border-b border-gray-200 dark:border-dark-border">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">Библиотека</h2>
                    <StyledInput
                        placeholder="Поиск..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="text-sm py-1.5"
                    />
                </div>

                <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-border">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                        Категория
                    </label>
                    <Dropdown
                        width="w-56"
                        align="left"
                        trigger={
                            <button className="w-56 flex items-center justify-between px-3 py-2 bg-gray-50 dark:bg-dark-hover-bg border border-gray-300 dark:border-dark-border rounded-lg text-sm text-gray-900 dark:text-white hover:border-teal-custom transition-colors focus:outline-none focus:ring-2 focus:ring-teal-custom/20 font-medium">
                                <div className="flex items-center truncate">
                                    {currentCategoryMeta?.color ? (
                                        <span className="w-3 h-3 rounded-full mr-2 flex-shrink-0" style={{ backgroundColor: currentCategoryMeta.color }} />
                                    ) : (
                                        <DynamicIcon name={currentCategoryMeta?.icon as IconName} className="w-4 h-4 mr-2 text-teal-custom flex-shrink-0" />
                                    )}
                                    <span className="truncate">{currentCategoryMeta?.label}</span>
                                </div>
                                <DynamicIcon name="ChevronDownIcon" className="w-4 h-4 text-gray-500 ml-2 flex-shrink-0" />
                            </button>
                        }
                    >
                        {categoryOptions.map(cat => {
                            const isActive = openCategory === cat.key;
                            return (
                                <DropdownItem
                                    key={cat.key}
                                    onClick={() => setOpenCategory(cat.key)}
                                    className={`flex items-center px-4 py-2 text-sm ${isActive ? 'bg-teal-custom/10 text-teal-custom font-bold' : 'text-gray-700 dark:text-gray-200'}`}
                                >
                                    {cat.color ? (
                                        <span className="w-3 h-3 rounded-full mr-3 flex-shrink-0" style={{ backgroundColor: cat.color }} />
                                    ) : (
                                        <DynamicIcon
                                            name={cat.icon as IconName}
                                            className={`w-4 h-4 mr-3 ${isActive ? 'text-teal-custom' : 'text-gray-500 dark:text-gray-400'}`}
                                        />
                                    )}
                                    <span>{cat.label}</span>
                                    {isActive && <DynamicIcon name="CheckIcon" className="w-4 h-4 ml-auto text-teal-custom" />}
                                </DropdownItem>
                            );
                        })}
                    </Dropdown>
                </div>
            </div>

            {/* Scrollable Grid Zone */}
            <div className="flex-grow overflow-y-auto p-3 bg-gray-50/50 dark:bg-dark-content-bg/50">

                {/* Upload Button (Always Visible) */}
                <div className="mb-3">
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".svg,.png,.webp,.jpg,.jpeg"
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full border-2 border-dashed border-gray-300 dark:border-slate-600 rounded-lg p-3 flex flex-col items-center justify-center text-gray-500 hover:text-teal-custom hover:border-teal-custom hover:bg-white dark:hover:bg-slate-800 transition-all"
                    >
                        <DynamicIcon name="PlusIcon" className="w-6 h-6 mb-1" />
                        <span className="text-xs font-semibold">Загрузить иконку</span>
                    </button>
                </div>

                {isLoading ? (
                    <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                        <DynamicIcon name="CogIcon" className="w-8 h-8 animate-spin mb-2" />
                        <p className="text-xs">Загрузка библиотеки...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-2">
                        {/* Render Standard + DB items */}
                        {(openCategory !== 'custom') && filteredItems.map(item => {
                            const isCustomFile = !!item.customIconUrl;
                            // Check if it's a non-system DB element for delete ability
                            const dbEl = libraryElements.find(el => el.type_key === item.type);
                            const canDelete = dbEl && !dbEl.is_system;

                            return (
                                <div
                                    key={item.type}
                                    draggable
                                    onDragStart={(e) => onDragStart(e, item.type)}
                                    className="group flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-dark-card-bg cursor-grab hover:border-teal-custom hover:shadow-md transition-all active:cursor-grabbing h-24 relative overflow-hidden"
                                >
                                    <div className={`p-2 ${isCustomFile ? '' : 'bg-gray-50 dark:bg-slate-800'} rounded-full mb-1 group-hover:bg-teal-custom/10 transition-colors`}>
                                        {renderItemIcon(item)}
                                    </div>
                                    <span className="text-[10px] text-center text-gray-900 dark:text-gray-100 font-semibold leading-tight w-full line-clamp-2 break-words px-1">
                                        {item.label}
                                    </span>
                                    {canDelete && (
                                        <button
                                            onClick={(e) => { e.stopPropagation(); e.preventDefault(); handleDeleteCustomIcon(e, item.type, item.label); }}
                                            className="absolute top-1 right-1 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                            title="Удалить"
                                        >
                                            <DynamicIcon name="XMarkIcon" className="w-3 h-3" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}

                        {/* Render Legacy Custom Items (base64) */}
                        {(openCategory === 'custom' || openCategory === 'all') && filteredCustomIcons.map(icon => (
                            <div
                                key={icon.id}
                                draggable
                                onDragStart={(e) => onDragStart(e, icon.id)}
                                className="group flex flex-col items-center justify-center p-2 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-dark-card-bg cursor-grab hover:border-teal-custom hover:shadow-md transition-all active:cursor-grabbing h-24 relative overflow-hidden"
                            >
                                <div className="w-10 h-10 mb-1 flex items-center justify-center relative">
                                    <img src={icon.dataUrl} alt={icon.name} className="w-full h-full object-contain" />
                                </div>
                                <span className="text-[10px] text-center text-gray-900 dark:text-gray-100 font-semibold leading-tight w-full line-clamp-2 break-words px-1">
                                    {icon.name}
                                </span>
                                <button
                                    onClick={(e) => handleDeleteCustomIcon(e, icon.id, icon.name)}
                                    className="absolute top-1 right-1 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    title="Удалить"
                                >
                                    <DynamicIcon name="XMarkIcon" className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {!isLoading && filteredItems.length === 0 && filteredCustomIcons.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                        <DynamicIcon name="SearchIcon" className="w-8 h-8 mb-2 opacity-50" />
                        <p className="text-xs">Элементы не найдены</p>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <Portal>
                    <div className="fixed inset-0 bg-gray-900/50 flex items-center justify-center z-modal p-4 animate-fade-in backdrop-blur-sm">
                        <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow-xl p-6 w-full max-w-sm animate-scale-in border border-gray-200 dark:border-slate-700">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Добавить иконку</h3>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Название</label>
                                    <StyledInput
                                        value={iconName}
                                        onChange={(e) => setIconName(e.target.value)}
                                        className="!bg-gray-100 dark:!bg-slate-800 border-gray-400 dark:border-slate-500 focus:border-teal-custom"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Категория</label>
                                    <div className="relative">
                                        <select
                                            value={iconCategory}
                                            onChange={(e) => setIconCategory(e.target.value)}
                                            className="w-full pl-3 pr-8 py-2 border border-gray-400 rounded-lg text-sm bg-gray-100 text-gray-900 dark:bg-slate-800 dark:border-slate-500 dark:text-white appearance-none focus:ring-1 focus:ring-teal-custom focus:border-teal-custom"
                                        >
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id} className="text-gray-900 bg-white dark:bg-slate-800 dark:text-white">
                                                    {cat.name}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                                            <DynamicIcon name="ChevronDownIcon" className="w-4 h-4 text-gray-500" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between border border-gray-300 dark:border-slate-600 rounded-lg p-3 bg-gray-50 dark:bg-slate-800">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-900 dark:text-white">Есть порты?</label>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Может соединяться кабелем</p>
                                    </div>
                                    <ToggleSwitch
                                        id="has-ports-toggle"
                                        checked={iconHasPorts}
                                        onChange={setIconHasPorts}
                                    />
                                </div>

                                {uploadError && <p className="text-xs text-red-500 bg-red-50 p-2 rounded border border-red-100">{uploadError}</p>}
                            </div>

                            <div className="flex justify-end gap-2 mt-6">
                                <button
                                    onClick={() => { setIsUploadModalOpen(false); setUploadFile(null); }}
                                    className="px-4 py-2 text-sm text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 transition-colors"
                                    disabled={isSaving}
                                >
                                    Отмена
                                </button>
                                <button
                                    onClick={handleSaveCustomIcon}
                                    className="px-4 py-2 text-sm text-white bg-teal-custom rounded-lg hover:bg-teal-hover shadow-sm transition-colors disabled:opacity-50"
                                    disabled={isSaving}
                                >
                                    {isSaving ? 'Сохранение...' : 'Сохранить'}
                                </button>
                            </div>
                        </div>
                    </div>
                </Portal>
            )}

            <ConfirmModal
                isOpen={!!deletingIcon}
                onClose={() => setDeletingIcon(null)}
                onConfirm={async () => confirmDeleteIcon()}
                title="Удалить элемент?"
                message={`Удалить "${deletingIcon?.name}"? Он также исчезнет со всех карт.`}
                type="danger"
                confirmLabel="Удалить"
            />
        </div>
    );
};

export default NetworkMapSidebar;
