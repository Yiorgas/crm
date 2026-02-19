import * as React from 'react';
import DynamicIcon from './icons';
import { SpecialistRole, RequestStatus, ConsumableItem, HistoryLogItem, ConsumableStatus } from '../types';
import RequestConsumablesTab from './tabs/RequestConsumablesTab';
import { getBadgeStyles, formatDateForDisplay } from '../utils/helpers';
import { useToast } from '../contexts/ToastContext';
import { format } from 'date-fns';
import ru from 'date-fns/locale/ru';
import Portal from './Portal';
import { useNavigate } from 'react-router-dom';

// --- Sub-components ---
const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${active ? 'bg-teal-custom text-white shadow' : 'text-text-secondary dark:text-dark-text-secondary hover:bg-gray-100 dark:hover:bg-slate-700'}`}
    >
        {children}
    </button>
);

// --- Main Modal Component ---
interface ResourceFormModalProps<T extends { id: string }> {
    isOpen: boolean;
    onClose: () => void;
    onSaveSuccess: () => void;
    onSave: (formData: T, oldData?: T | null, consumables?: { consumable_id: string; quantity: number }[]) => Promise<void>;
    onArchive?: () => void;
    onEdit?: () => void;
    initialMode: 'view' | 'edit' | 'new';
    itemData: T | null;
    newItemData?: Partial<T>;
    titleConfig: {
        view?: string;
        edit: string;
        new: string;
        viewSubtitle?: string;
    };
    userRole: SpecialistRole | null;
    tabs?: ('details' | 'history' | 'equipment' | 'requests' | 'files' | 'consumables' | 'screenshots')[];
    historyConfig?: {
        history: HistoryLogItem[];
        isLoading: boolean;
    };
    consumablesConfig?: {
        available: ConsumableItem[];
        initial: { consumable_id: string; quantity: number }[];
        sectionRef: React.RefObject<HTMLDivElement>;
    };
    onValuesChange?: (changedValues: Partial<T>, currentValues: T) => Partial<T> | void;
    resetConsumablesOnFieldChange?: keyof T;
    renderExtraFooterActions?: (itemData: T | null, mode: 'view' | 'edit' | 'new') => React.ReactNode;

    renderDetailsForm: (params: {
        formData: T | Partial<T>;
        handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => void;
        handleDateChange: (name: string, date: Date | null) => void;
        isViewMode: boolean;
        mode: 'view' | 'edit' | 'new';
        error: string | null;
    }) => React.ReactNode;
    renderViewForm?: (itemData: T) => React.ReactNode;
    renderTabContent?: (tabId: string) => React.ReactNode;
}

function ResourceFormModal<T extends { id: string }>(props: ResourceFormModalProps<T>) {
    const {
        isOpen, onClose, onSaveSuccess, onSave, onArchive, onEdit, initialMode, itemData, newItemData,
        titleConfig, userRole, tabs = ['details'], historyConfig, consumablesConfig, onValuesChange, resetConsumablesOnFieldChange,
        renderExtraFooterActions,
        renderDetailsForm, renderViewForm, renderTabContent
    } = props;

    const [mode, setMode] = React.useState(initialMode);
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [formData, setFormData] = React.useState<T | Partial<T>>({});
    const [originalData, setOriginalData] = React.useState<T | null>(null);
    const [error, setError] = React.useState<string | null>(null);
    const [activeTab, setActiveTab] = React.useState(tabs[0]);
    const [selectedConsumables, setSelectedConsumables] = React.useState<{ consumable_id: string, quantity: number }[]>([]);
    const [consumableToAdd, setConsumableToAdd] = React.useState<string>('');
    const [isClosing, setIsClosing] = React.useState(false);

    const modalRef = React.useRef<HTMLDivElement>(null);
    const { addToast } = useToast();
    const navigate = useNavigate();
    const isGuest = userRole === SpecialistRole.Guest;

    const handleClose = React.useCallback(() => {
        setIsClosing(true);
        setTimeout(() => {
            onClose();
            setIsClosing(false);
        }, 200);
    }, [onClose]);

    React.useEffect(() => {
        if (isOpen) {
            setMode(initialMode);
            setActiveTab(tabs[0]);
            const initialFormData = initialMode === 'new' ? (newItemData || {}) : { ...itemData };
            setFormData(initialFormData as T | Partial<T>);
            setOriginalData(initialMode !== 'new' && itemData ? { ...itemData } : null);
            setSelectedConsumables(consumablesConfig?.initial || []);
            setError(null);
            setIsSubmitting(false);
        }
    }, [isOpen, initialMode, itemData, newItemData, tabs, consumablesConfig]);

    React.useEffect(() => {
        const handleEscKey = (event: KeyboardEvent) => { if (event.key === 'Escape') handleClose(); };
        if (isOpen) {
            document.addEventListener('keydown', handleEscKey);
            return () => document.removeEventListener('keydown', handleEscKey);
        }
    }, [isOpen, handleClose]);

    const handleOverlayClick = (event: React.MouseEvent<HTMLDivElement>) => {
        const target = event.target as HTMLElement;
        if (target.closest('.datepicker-popper') || target.closest('.certificate-modal')) return;
        if (modalRef.current && !modalRef.current.contains(target)) handleClose();
    };

    const handleCancel = () => {
        if (mode === 'edit' && initialMode === 'view') {
            setMode('view');
            setFormData(originalData as T | Partial<T>);
            setSelectedConsumables(consumablesConfig?.initial || []);
            setError(null);
        } else {
            handleClose();
        }
    };

    const handleFieldUpdate = (name: string, value: any) => {
        if (consumablesConfig && resetConsumablesOnFieldChange && name === resetConsumablesOnFieldChange) {
            setSelectedConsumables([]);
        }

        setFormData((prev: T | Partial<T>) => {
            let newState = { ...prev, [name]: value };
            if (onValuesChange) {
                const sideEffects = onValuesChange({ [name]: value } as Partial<T>, newState as T);
                if (sideEffects) {
                    newState = { ...newState, ...sideEffects };
                }
            }
            return newState;
        });
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        handleFieldUpdate(name, value);
    };

    const handleDateChange = (name: string, date: Date | null) => {
        handleFieldUpdate(name, date);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setIsSubmitting(true);
        try {
            await onSave(formData as T, originalData, selectedConsumables);
        } catch (err: any) {
            setError(err.message || 'Не удалось сохранить данные.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAddConsumable = () => {
        if (consumableToAdd && !selectedConsumables.some(sc => sc.consumable_id === consumableToAdd)) {
            setSelectedConsumables([...selectedConsumables, { consumable_id: consumableToAdd, quantity: 1 }]);
            setConsumableToAdd('');
        }
    };
    const handleRemoveConsumable = (id: string) => setSelectedConsumables(s => s.filter(sc => sc.consumable_id !== id));
    const handleConsumableQuantityChange = (id: string, qStr: string) => {
        let quantity = parseInt(qStr, 10);
        if (isNaN(quantity) || quantity < 1) quantity = 1;

        const stockItem = consumablesConfig?.available.find(c => c.id === id);
        const originalUsed = consumablesConfig?.initial.find(uc => uc.consumable_id === id)?.quantity || 0;
        const maxStock = (stockItem?.consumable_quantity || 0) + (mode === 'edit' ? originalUsed : 0);
        const newQuantity = Math.max(1, Math.min(quantity, maxStock));
        setSelectedConsumables(s => s.map(sc => sc.consumable_id === id ? { ...sc, quantity: newQuantity } : sc));
    };

    const handleNavigateToEntity = (type: string, id: string) => {
        if (type === 'request') {
            navigate(`/requests?viewId=${id}`);
        } else if (type === 'equipment') {
            navigate(`/equipment?viewId=${id}`);
        }
    };

    const isViewMode = mode === 'view';
    const statusName = (itemData as any)?.status_name;
    const isActionable = !isGuest && statusName !== RequestStatus.Archived;
    const title = titleConfig[mode as 'view' | 'edit' | 'new'] || ' ';

    const tabLabels: Record<string, string> = {
        details: 'Детали',
        files: 'Файлы',
        history: 'История',
        equipment: 'Оборудование',
        requests: 'Заявки',
        consumables: selectedConsumables.length > 0 ? `Расходники (${selectedConsumables.length})` : 'Расходники',
        screenshots: 'Скриншоты',
    };

    if (!isOpen) return null;

    return (
        <Portal>
            <div
                className={`fixed inset-0 bg-gray-600 bg-opacity-75 flex items-center justify-center z-modal p-4 ${isClosing ? 'animate-fade-out' : 'animate-fade-in'}`}
                onClick={handleOverlayClick}
            >
                <div
                    ref={modalRef}
                    className={`bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-xl p-3 sm:p-6 w-full max-w-3xl max-h-[90vh] flex flex-col ${isClosing ? 'animate-scale-out' : 'animate-scale-in'}`}
                >
                    <div className="flex justify-between items-start pb-4 border-b border-gray-200 dark:border-dark-border">
                        <div>
                            <h2 className="text-xl font-bold text-text-main dark:text-dark-text-main">{title}</h2>
                            {isViewMode && titleConfig.viewSubtitle && <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">{titleConfig.viewSubtitle}</p>}
                        </div>
                        <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:text-slate-400 dark:hover:text-slate-200"><DynamicIcon name="XMarkIcon" className="w-6 h-6" /></button>
                    </div>

                    {tabs.length > 1 && (
                        <div className="my-4">
                            <div className="bg-gray-100 dark:bg-dark-content-bg p-1 rounded-lg flex items-center space-x-1 overflow-x-auto">
                                {tabs.map(tab => {
                                    const isDisabled = tab === 'files' && mode === 'new';
                                    if (isDisabled) return null;
                                    return <TabButton key={tab} active={activeTab === tab} onClick={() => setActiveTab(tab)}>{tabLabels[tab] || tab.charAt(0).toUpperCase() + tab.slice(1)}</TabButton>
                                })}
                            </div>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="flex-grow flex flex-col min-h-0">
                        <div className="my-6 flex-grow overflow-y-auto pr-4">
                            {activeTab === 'details' && (
                                (isViewMode && renderViewForm && itemData) ?
                                    renderViewForm(itemData) :
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                                        {renderDetailsForm({ formData, handleChange, handleDateChange, isViewMode, mode, error })}
                                    </div>
                            )}

                            {activeTab === 'consumables' && consumablesConfig && (
                                <div ref={consumablesConfig.sectionRef}>
                                    <RequestConsumablesTab
                                        isViewMode={isViewMode}
                                        consumablesConfig={consumablesConfig}
                                        selectedConsumables={selectedConsumables}
                                        consumableToAdd={consumableToAdd}
                                        onConsumableToAddChange={setConsumableToAdd}
                                        onAddConsumable={handleAddConsumable}
                                        onRemoveConsumable={handleRemoveConsumable}
                                        onQuantityChange={handleConsumableQuantityChange}
                                    />
                                </div>
                            )}

                            {activeTab !== 'details' && activeTab !== 'consumables' && renderTabContent && renderTabContent(activeTab)}

                            {activeTab === 'history' && historyConfig && (
                                <div className="space-y-3">
                                    {historyConfig.isLoading ? <div className="text-center py-4"><DynamicIcon name="CogIcon" className="w-6 h-6 animate-spin mx-auto text-gray-400 dark:text-slate-500" /></div> :
                                        historyConfig.history.length > 0 ? historyConfig.history.map((log: HistoryLogItem) => (
                                            <div key={log.id} className="flex space-x-3 group">
                                                <div className="flex-shrink-0"><DynamicIcon name="UserCircleIcon" className="w-5 h-5 text-gray-400" /></div>
                                                <div className="flex-grow">
                                                    <p className="text-sm"><span className="font-semibold text-text-main dark:text-dark-text-main">{log.specialist_name}</span><span className="text-text-secondary dark:text-dark-text-secondary"> — {log.action}</span></p>
                                                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">{log.details}</p>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <p className="text-xs text-gray-400 dark:text-slate-500">{format(new Date(log.timestamp), 'd MMMM yyyy, HH:mm', { locale: ru })}</p>
                                                        {log.linked_entity_id && log.linked_entity_type && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleNavigateToEntity(log.linked_entity_type!, log.linked_entity_id!)}
                                                                className="text-xs text-teal-custom hover:underline flex items-center opacity-0 group-hover:opacity-100 transition-opacity"
                                                            >
                                                                Перейти к источнику <DynamicIcon name="ArrowUturnLeftIcon" className="w-3 h-3 ml-1 transform rotate-180" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        )) : <p className="text-center text-sm text-text-secondary dark:text-dark-text-secondary py-4">История изменений отсутствует.</p>}
                                </div>
                            )}
                        </div>

                        {error && (
                            <div className="text-sm text-red-600 text-center bg-red-50 dark:bg-red-500/10 dark:text-red-400 p-3 rounded-md mb-4">{error}</div>
                        )}

                        <div className="pt-4 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-3 border-t border-gray-200 dark:border-dark-border">
                            <div className="w-full sm:w-auto">
                                {isViewMode && !isGuest && (
                                    <div className="flex items-center gap-3 w-full sm:w-auto">
                                        {(onEdit || true) && (
                                            <button
                                                type="button"
                                                onClick={onEdit || (() => setMode('edit'))}
                                                className="w-full justify-center px-4 py-2 text-sm text-white bg-teal-custom rounded-md flex items-center hover:bg-teal-hover transition-colors"
                                            >
                                                <DynamicIcon name="PencilIcon" className="w-4 h-4 mr-2" />
                                                Изменить
                                            </button>
                                        )}
                                        {onArchive && statusName !== RequestStatus.Archived && (
                                            <button
                                                type="button"
                                                onClick={onArchive}
                                                className="w-full justify-center px-4 py-2 text-sm text-white bg-orange-600 rounded-md flex items-center hover:bg-orange-700 transition-colors"
                                            >
                                                <DynamicIcon name="ArchiveBoxIcon" className="w-4 h-4 mr-2" />
                                                Архивировать
                                            </button>
                                        )}
                                        {renderExtraFooterActions && renderExtraFooterActions(itemData, mode)}
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                                {isViewMode ? <button type="button" onClick={handleClose} className="w-full justify-center px-4 py-2 text-sm text-white bg-teal-custom rounded-md hover:bg-teal-hover transition-colors">Закрыть</button> :
                                    (<>
                                        <button type="button" onClick={handleCancel} disabled={isSubmitting} className="w-full justify-center px-4 py-2 text-sm text-white bg-button-dark-bg hover:bg-button-dark-hover-bg dark:bg-slate-600 dark:hover:bg-slate-500 rounded-md shadow-sm disabled:opacity-50 transition-colors">Отмена</button>
                                        <button type="submit" disabled={isSubmitting} className="w-full justify-center px-4 py-2 text-sm text-white bg-green-600 hover:bg-green-700 rounded-md disabled:opacity-50 flex items-center transition-colors">{isSubmitting && <DynamicIcon name="CogIcon" className="w-4 h-4 mr-2 animate-spin" />}{isSubmitting ? 'Сохранение...' : 'Сохранить'}</button>
                                    </>)}
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </Portal>
    );
};

export default ResourceFormModal;