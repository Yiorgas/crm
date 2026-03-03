import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { ConsumableItem, SpecialistRole, DirectoryItem, HistoryLogItem, PaginatedResponse } from '../types';
import * as api from '../services/api';
import { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { formatDateForApi } from '../utils/helpers';

export const useConsumablesLogic = (layoutRef: React.RefObject<ResourcePageLayoutRef>) => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const userRole = specialist?.specialist_role || null;
    const isGuest = userRole === SpecialistRole.Guest;

    const [modalState, setModalState] = React.useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: ConsumableItem | null;
    }>({ mode: null, currentItem: null });

    const [directories, setDirectories] = React.useState<{
        types: DirectoryItem[];
        statuses: DirectoryItem[];
        locations: DirectoryItem[];
    }>({ types: [], statuses: [], locations: [] });

    const [history, setHistory] = React.useState<HistoryLogItem[]>([]);
    const [isHistoryLoading, setIsHistoryLoading] = React.useState(false);

    // Deep Linking
    React.useEffect(() => {
        const viewId = searchParams.get('viewId');
        if (viewId) {
            api.getConsumableById(viewId).then(consumable => {
                setModalState({ mode: 'view', currentItem: consumable });
            }).catch(err => {
                console.error("Consumable from URL not found", err);
                addToast("Расходник по ссылке не найден", "error");
            });
        }
    }, [searchParams]);

    // Load directories
    React.useEffect(() => {
        const fetchDependencies = async () => {
            const fetchedDirectories = await api.getDirectories();
            setDirectories({
                types: fetchedDirectories.consumableTypes,
                statuses: fetchedDirectories.consumableStatuses,
                locations: fetchedDirectories.locations,
            });
        };
        fetchDependencies();
    }, []);

    // Load history when viewing
    React.useEffect(() => {
        if (modalState.mode === 'view' && modalState.currentItem) {
            setIsHistoryLoading(true);
            api.getHistoryForTarget(modalState.currentItem.id)
                .then(setHistory)
                .finally(() => setIsHistoryLoading(false));
        }
    }, [modalState.mode, modalState.currentItem]);

    const fetchPageData = React.useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<ConsumableItem>> => {
        return api.getConsumables(page, pageSize, filters);
    }, []);

    const handleCloseModal = () => {
        setModalState({ mode: null, currentItem: null });
        if (searchParams.get('viewId')) {
            setSearchParams(prev => {
                const newParams = new URLSearchParams(prev);
                newParams.delete('viewId');
                return newParams;
            }, { replace: true });
        }
    };

    const handleSaveSuccess = async (savedItemId?: string) => {
        layoutRef.current?.refreshData();
        if (savedItemId) {
            try {
                const refreshed = await api.getConsumableById(savedItemId);
                setModalState({ mode: 'view', currentItem: refreshed });
            } catch {
                handleCloseModal();
            }
        } else {
            handleCloseModal();
        }
    };

    const handleSaveConsumable = async (formData: ConsumableItem) => {
        if (!formData.consumable_name?.trim()) { addToast('Введите наименование расходника', 'warning'); return; }
        if (!formData.type_id) { addToast('Выберите тип расходника', 'warning'); return; }
        if (formData.consumable_quantity < 0) { addToast('Количество не может быть отрицательным', 'warning'); return; }

        try {
            let message = '';
            let savedId = '';
            const currentUserId = specialist?.id || '';

            if (modalState.mode === 'new') {
                const newConsumableData: Omit<ConsumableItem, 'id' | 'consumable_status' | 'consumable_status_color' | 'type_color' | 'location_color' | 'type_name' | 'location_name'> = {
                    consumable_name: formData.consumable_name,
                    type_id: formData.type_id,
                    consumable_quantity: Number(formData.consumable_quantity),
                    consumable_unit: formData.consumable_unit,
                    consumable_min_stock: Number(formData.consumable_min_stock),
                    location_id: formData.location_id,
                    consumable_last_update_at: formatDateForApi(new Date(), false) || '',
                };
                const created = await api.createConsumable(newConsumableData as any, currentUserId);
                message = 'Расходник успешно создан!';
                savedId = created.id;
            } else {
                const updatedData: Partial<ConsumableItem> & { id: string } = {
                    id: formData.id,
                    consumable_name: formData.consumable_name,
                    type_id: formData.type_id,
                    consumable_quantity: Number(formData.consumable_quantity),
                    consumable_unit: formData.consumable_unit,
                    consumable_min_stock: Number(formData.consumable_min_stock),
                    location_id: formData.location_id,
                    consumable_last_update_at: formatDateForApi(new Date(), false),
                };
                await api.updateConsumable(updatedData, currentUserId);
                message = 'Расходник успешно обновлен!';
                savedId = formData.id;
            }
            addToast(message, 'success');
            handleSaveSuccess(savedId);
        } catch (error: any) {
            console.warn("Validation warning during consumable save:", error.message);
            throw error;
        }
    };

    const openModal = (mode: 'view' | 'edit', item: ConsumableItem) => {
        setModalState({ mode, currentItem: item });
    };

    const openCreateModal = () => {
        setModalState({ mode: 'new', currentItem: null });
    };

    return {
        userRole, isGuest,
        modalState, directories, history, isHistoryLoading,
        fetchPageData, openModal, openCreateModal,
        handleCloseModal, handleSaveSuccess, handleSaveConsumable
    };
};
