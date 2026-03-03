
import * as React from 'react';
import DynamicIcon from '../icons';
import { DirectoryItem } from '../../types';
import DirectoryFormModal from '../DirectoryFormModal';
import ConfirmModal from '../ConfirmModal';
import * as api from '../../services/api';
import { DirectoryName } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';

interface DirectorySubTab {
    id: DirectoryName;
    label: string;
}

const directorySubTabs: DirectorySubTab[] = [
    { id: 'requestCategories', label: 'Заявки: Категории' },
    { id: 'requestStatuses', label: 'Заявки: Статусы' },
    { id: 'requestPriorities', label: 'Заявки: Приоритеты' },
    { id: 'equipmentTypes', label: 'Оборудование: Типы' },
    { id: 'equipmentStatuses', label: 'Оборудование: Статусы' },
    { id: 'locations', label: 'Местоположения' },
    { id: 'consumableTypes', label: 'Расходники: Типы' },
    { id: 'consumableStatuses', label: 'Расходники: Статусы' },
    { id: 'instructionCategories', label: 'Инструкции: Категории' },
    { id: 'maintenanceCategories', label: 'Техработы: Категории' },
    { id: 'networkMapCategories', label: 'Карта сети: Категории' },
];

const DirectoriesSettings: React.FC = () => {
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [directories, setDirectories] = React.useState<Record<DirectoryName, DirectoryItem[]>>({
        requestCategories: [], requestStatuses: [], requestPriorities: [], equipmentTypes: [],
        equipmentStatuses: [], locations: [], consumableTypes: [], consumableStatuses: [],
        instructionCategories: [], instructionStatuses: [], maintenanceCategories: [], networkMapCategories: []
    });
    const [activeDirectorySubTab, setActiveDirectorySubTab] = React.useState<DirectoryName>(directorySubTabs[0].id);
    const [modalState, setModalState] = React.useState<{
        isOpen: boolean;
        title: string;
        currentItem: DirectoryItem | null;
    }>({
        isOpen: false,
        title: '',
        currentItem: null,
    });

    // Deletion state
    const [deletingId, setDeletingId] = React.useState<string | null>(null);
    const [isDeleting, setIsDeleting] = React.useState(false);

    const { addToast } = useToast();

    const fetchDirectories = React.useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const dirs = await api.getDirectories();
            setDirectories(dirs);
        } catch (err) {
            setError('Не удалось загрузить справочники.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    React.useEffect(() => {
        fetchDirectories();
    }, [fetchDirectories]);

    const handleOpenModal = (currentItem: DirectoryItem | null = null) => {
        const subTab = directorySubTabs.find(st => st.id === activeDirectorySubTab);
        if (!subTab) return;

        setModalState({
            isOpen: true,
            title: `${currentItem ? 'Редактировать' : 'Добавить'} "${subTab.label}"`,
            currentItem,
        });
    };

    const handleCloseModal = () => {
        setModalState({ isOpen: false, title: '', currentItem: null });
    };

    const saveHandler = async (item: { id?: string; name: string; color: string; }) => {
        try {
            if (item.id) {
                await api.updateDirectoryItem(activeDirectorySubTab, item as DirectoryItem);
                addToast('Элемент успешно обновлен.', 'success');
            } else {
                await api.createDirectoryItem(activeDirectorySubTab, item.name, item.color);
                addToast('Элемент успешно создан.', 'success');
            }
            handleCloseModal();
            fetchDirectories(); // Refresh data
        } catch (err: any) {
            console.error("Failed to save directory item", err);
            throw err;
        }
    };

    const deleteHandler = async (id: string) => {
        setDeletingId(id);
    };

    const confirmDelete = async () => {
        if (!deletingId) return;
        setIsDeleting(true);
        try {
            await api.deleteDirectoryItem(activeDirectorySubTab, deletingId);
            addToast('Элемент успешно удален.', 'success');
            setDeletingId(null);
            fetchDirectories(); // Refresh data
        } catch (err: any) {
            console.error('Failed to delete item', err);
            addToast(err.message || 'Ошибка при удалении элемента.', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    if (isLoading) {
        return <div className="text-center py-10"><DynamicIcon name="CogIcon" className="w-8 h-8 mx-auto animate-spin text-gray-400" /></div>;
    }

    if (error) {
        return <div className="text-center py-10 text-red-500">{error}</div>;
    }

    const currentDirectoryData = directories[activeDirectorySubTab] || [];
    const subTab = directorySubTabs.find(st => st.id === activeDirectorySubTab);

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="md:col-span-1">
                <nav className="space-y-1">
                    {directorySubTabs.map(subTab => (
                        <button key={subTab.id} onClick={() => setActiveDirectorySubTab(subTab.id)}
                            className={`w-full text-left flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors text-sm
                            ${activeDirectorySubTab === subTab.id ? 'bg-teal-custom text-white shadow font-medium' : 'hover:bg-gray-200 dark:hover:bg-slate-700 text-text-secondary dark:text-dark-text-secondary'}`}>
                            <span>{subTab.label}</span>
                        </button>
                    ))}
                </nav>
            </div>
            <div className="md:col-span-3">
                <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold text-text-main dark:text-dark-text-main">{subTab?.label}</h4>
                    <button onClick={() => handleOpenModal()} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-teal-custom text-white hover:bg-teal-hover">
                        <DynamicIcon name="PlusIcon" className="w-5 h-5" />
                        <span>Добавить</span>
                    </button>
                </div>
                <div className="bg-white dark:bg-dark-card-bg rounded-lg shadow min-h-[300px]">
                    {currentDirectoryData.length > 0 ? (
                        <ul className="divide-y divide-gray-100 dark:divide-slate-700">
                            {currentDirectoryData.map(item => (
                                <li key={item.id} className="p-3 flex justify-between items-center">
                                    <div className="flex items-center text-text-main dark:text-dark-text-main">
                                        <span className="w-4 h-4 rounded-full mr-3" style={{ backgroundColor: item.color }}></span>
                                        <span>{item.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button aria-label="Редактировать" onClick={() => handleOpenModal(item)} className="p-1 text-gray-400 dark:text-slate-500 hover:text-teal-custom dark:hover:text-teal-custom rounded-full"><DynamicIcon name="PencilIcon" className="w-5 h-5" /></button>
                                        <button aria-label="Удалить" onClick={() => deleteHandler(item.id)} className="p-1 text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-500 rounded-full"><DynamicIcon name="TrashIcon" className="w-5 h-5" /></button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="flex items-center justify-center h-full text-text-secondary dark:text-dark-text-secondary">
                            <p>В этом справочнике нет записей.</p>
                        </div>
                    )}
                </div>
            </div>
            {modalState.isOpen && (
                <DirectoryFormModal
                    isOpen={modalState.isOpen}
                    onClose={handleCloseModal}
                    onSave={saveHandler}
                    currentItem={modalState.currentItem}
                    title={modalState.title}
                />
            )}

            <ConfirmModal
                isOpen={!!deletingId}
                onClose={() => setDeletingId(null)}
                onConfirm={confirmDelete}
                title="Удалить элемент справочника?"
                message="Вы уверены, что хотите безвозвратно удалить этот элемент? Если он используется в существующих записях, удаление может быть заблокировано системой."
                type="danger"
                confirmLabel="Удалить"
                isLoading={isDeleting}
            />
        </div>
    );
};

export default DirectoriesSettings;
