import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { InitiatorItem, SpecialistRole, EquipmentItem, DetailedRequestItem, PaginatedResponse } from '../types';
import * as api from '../services/api';
import { syncFromAd } from '../services/api/active-directory.api';
import { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

export const useInitiatorsLogic = (layoutRef: React.RefObject<ResourcePageLayoutRef>) => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    const userRole = specialist?.specialist_role || null;
    const isGuest = userRole === SpecialistRole.Guest;

    const [modalState, setModalState] = React.useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: InitiatorItem | null;
    }>({ mode: null, currentItem: null });

    const [assignedEquipment, setAssignedEquipment] = React.useState<EquipmentItem[]>([]);
    const [requestHistory, setRequestHistory] = React.useState<DetailedRequestItem[]>([]);
    const [isLoadingRelated, setIsLoadingRelated] = React.useState(false);
    const [isSyncing, setIsSyncing] = React.useState(false);

    // Deep Linking
    React.useEffect(() => {
        const viewId = searchParams.get('viewId');
        if (viewId) {
            api.getInitiatorById(viewId).then(initiator => {
                setModalState({ mode: 'view', currentItem: initiator });
            }).catch(err => {
                console.error("Initiator from URL not found", err);
                addToast("Инициатор по ссылке не найден", "error");
            });
        }
    }, [searchParams]);

    // Load related data when viewing
    React.useEffect(() => {
        if (modalState.mode === 'view' && modalState.currentItem) {
            setIsLoadingRelated(true);
            Promise.all([
                api.getEquipmentForInitiator(modalState.currentItem.id),
                api.getRequestsForInitiator(modalState.currentItem.id)
            ]).then(([equipment, requests]) => {
                setAssignedEquipment(equipment);
                const sortedRequests = requests.sort((a, b) => new Date(b.request_created_at).getTime() - new Date(a.request_created_at).getTime());
                setRequestHistory(sortedRequests);
            }).finally(() => {
                setIsLoadingRelated(false);
            });
        }
    }, [modalState.mode, modalState.currentItem]);

    const fetchPageData = React.useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<InitiatorItem>> => {
        return api.getInitiators(page, pageSize, filters);
    }, []);

    const handleCloseModal = () => {
        setModalState({ mode: null, currentItem: null });
    };

    const handleSaveSuccess = async (savedItemId?: string) => {
        layoutRef.current?.refreshData();
        if (savedItemId) {
            try {
                const refreshed = await api.getInitiatorById(savedItemId);
                setModalState({ mode: 'view', currentItem: refreshed });
            } catch {
                handleCloseModal();
            }
        } else {
            handleCloseModal();
        }
    };

    const handleSaveInitiator = async (formData: InitiatorItem) => {
        try {
            let savedId = '';
            if (modalState.mode === 'new') {
                const created = await api.createInitiator(formData);
                addToast('Инициатор создан', 'success');
                savedId = created.id;
            } else {
                await api.updateInitiator({ id: modalState.currentItem!.id, ...formData });
                addToast('Инициатор обновлен', 'success');
                savedId = modalState.currentItem!.id;
            }
            handleSaveSuccess(savedId);
        } catch (error: any) {
            console.warn("Validation warning during initiator save:", error.message);
            addToast(error.message || 'Ошибка сохранения', 'error');
            throw error;
        }
    };

    const handleAdSync = async () => {
        setIsSyncing(true);
        try {
            const result = await syncFromAd();
            addToast(`Синхронизация завершена: создано ${result.created}, обновлено ${result.updated}`, 'success');
            layoutRef.current?.refreshData();
        } catch (err: any) {
            addToast(err.message || 'Ошибка синхронизации с AD', 'error');
        } finally {
            setIsSyncing(false);
        }
    };

    const openModal = (mode: 'view' | 'edit', item: InitiatorItem) => {
        setModalState({ mode, currentItem: item });
    };

    const openCreateModal = () => {
        setModalState({ mode: 'new', currentItem: null });
    };

    return {
        userRole, isGuest, navigate,
        modalState, assignedEquipment, requestHistory, isLoadingRelated, isSyncing,
        fetchPageData, openModal, openCreateModal,
        handleCloseModal, handleSaveSuccess, handleSaveInitiator, handleAdSync
    };
};
