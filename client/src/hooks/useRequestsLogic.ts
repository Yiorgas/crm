import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    DetailedRequestItem, FormRequestItem, RequestStatus, SpecialistRole,
    DirectoryItem, SpecialistItem, InitiatorItem, RawRequestItem,
    ConsumableItem, RequestAttachment, PaginatedResponse
} from '../types';
import * as api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useSocket } from '../contexts/SocketContext';
import { parseDateForPicker } from '../utils/helpers';
import { ResourcePageLayoutRef } from '../components/ResourcePageLayout';

export const useRequestsLogic = (layoutRef: React.RefObject<ResourcePageLayoutRef>) => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const { socket } = useSocket();
    const [searchParams, setSearchParams] = useSearchParams();

    const userRole = specialist?.specialist_role || null;
    const isGuest = userRole === SpecialistRole.Guest;

    // Modal State
    const [modalState, setModalState] = useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: FormRequestItem | null;
    }>({ mode: null, currentItem: null });

    const [modalAttachments, setModalAttachments] = useState<RequestAttachment[]>([]);
    const [requestHistory, setRequestHistory] = useState<any[]>([]);
    const [isHistoryLoading, setIsHistoryLoading] = useState(false);

    // Status Modal State
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [selectedIdsForStatus, setSelectedIdsForStatus] = useState<string[]>([]);

    // File Deletion State
    const [fileToDelete, setFileToDelete] = useState<string | null>(null);
    const [isDeletingFile, setIsDeletingFile] = useState(false);

    // Directories
    const [directories, setDirectories] = useState<{
        categories: DirectoryItem[];
        statuses: DirectoryItem[];
        priorities: DirectoryItem[];
        specialists: SpecialistItem[];
        initiators: InitiatorItem[];
    }>({ categories: [], statuses: [], priorities: [], specialists: [], initiators: [] });

    // Consumables
    const [allConsumables, setAllConsumables] = useState<ConsumableItem[]>([]);

    // --- Effects ---

    // 1. Listen for real-time updates
    useEffect(() => {
        if (!socket) return;

        const handleUpdate = () => {
            layoutRef.current?.refreshData();
        };

        socket.on('request_created', (newReq: any) => {
            addToast(`Новая заявка: ${newReq.request_number}`, 'info');
            handleUpdate();
        });

        socket.on('request_updated', handleUpdate);

        return () => {
            socket.off('request_created');
            socket.off('request_updated');
        };
    }, [socket, addToast, layoutRef]);

    // 2. Load static directories
    useEffect(() => {
        const fetchDirectories = async () => {
            try {
                const [fetchedDirectories, specialists, initiatorsResponse] = await Promise.all([
                    api.getDirectories(),
                    api.getSpecialists(),
                    api.getInitiators(1, 1000, {}),
                ]);
                const filteredSpecialists = specialists.filter(s => s.specialist_role !== SpecialistRole.Guest);

                setDirectories({
                    categories: fetchedDirectories.requestCategories,
                    statuses: fetchedDirectories.requestStatuses,
                    priorities: fetchedDirectories.requestPriorities,
                    specialists: filteredSpecialists,
                    initiators: initiatorsResponse.data,
                });
            } catch (error) {
                console.error("Failed to fetch directories", error);
                addToast("Ошибка загрузки справочников", "error");
            }
        };
        fetchDirectories();
    }, [addToast]);

    // 3. Check for Deep Linking
    useEffect(() => {
        const viewId = searchParams.get('viewId');
        if (viewId) {
            api.getRequestById(viewId).then(request => {
                openModal('view', request);
            }).catch(err => {
                console.error("Request from URL not found", err);
                addToast("Заявка по ссылке не найдена", "error");
            });
        }
    }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

    // --- Helpers ---

    const refreshConsumables = async () => {
        try {
            const consumables = await api.getAllConsumablesDictionary();
            setAllConsumables(consumables);
        } catch (error) {
            console.error("Failed to refresh consumables", error);
        }
    };

    const fetchPageData = useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<DetailedRequestItem>> => {
        return api.getRequests(page, pageSize, filters);
    }, []);

    // --- Actions ---

    const openModal = async (mode: 'view' | 'edit' | 'new', item: DetailedRequestItem | null) => {
        await refreshConsumables();

        if (mode === 'new') {
            setModalState({ mode: 'new', currentItem: null });
            setModalAttachments([]);
            setRequestHistory([]);
        } else if (item) {
            try {
                const fullItem = await api.getRequestById(item.id);
                const parsedItem: FormRequestItem = {
                    ...fullItem,
                    request_created_at: parseDateForPicker(fullItem.request_created_at),
                    request_closed_at: parseDateForPicker(fullItem.request_closed_at),
                };
                setModalState({ mode, currentItem: parsedItem });
                setModalAttachments(fullItem.attachments || []);

                setIsHistoryLoading(true);
                api.getHistoryForTarget(item.id).then(logs => {
                    setRequestHistory(logs);
                }).catch(err => {
                    console.error("Failed to load history", err);
                }).finally(() => {
                    setIsHistoryLoading(false);
                });
            } catch (err) {
                addToast("Не удалось загрузить полные данные заявки", "error");
            }
        }
    };

    const closeModal = () => {
        setModalState({ mode: null, currentItem: null });
        setModalAttachments([]);
        setRequestHistory([]);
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
        refreshConsumables();
        if (savedItemId) {
            try {
                const detailed = await api.getRequestById(savedItemId);
                openModal('view', detailed);
            } catch {
                closeModal();
            }
        } else {
            closeModal();
        }
    };

    const handleSaveRequest = async (formData: FormRequestItem, oldData: FormRequestItem | null, selectedConsumables: { consumable_id: string; quantity: number }[]) => {
        if (!formData.request_theme?.trim()) {
            addToast('Пожалуйста, введите тему заявки', 'warning');
            return;
        }
        if (!formData.initiator_id) {
            addToast('Пожалуйста, выберите инициатора', 'warning');
            return;
        }
        if (!formData.category_id) {
            addToast('Пожалуйста, выберите категорию', 'warning');
            return;
        }

        const consumablesPayload = selectedConsumables.map(({ consumable_id, quantity }) => ({
            consumable_id,
            quantity: Number(quantity)
        }));

        try {
            if (modalState.mode === 'new') {
                const newRequestData: Omit<RawRequestItem, 'id' | 'request_number'> = {
                    request_theme: formData.request_theme,
                    request_description: formData.request_description,
                    initiator_id: formData.initiator_id,
                    specialist_id: formData.specialist_id,
                    category_id: formData.category_id,
                    priority_id: formData.priority_id,
                    status_id: formData.status_id,
                    request_created_at: formData.request_created_at?.toISOString() || new Date().toISOString(),
                };
                const created = await api.createRequest(newRequestData, consumablesPayload);
                addToast('Заявка успешно создана!', 'success');

                const detailed = await api.getRequestById(created.id);
                openModal('view', detailed);
                layoutRef.current?.refreshData();
                return;
            } else {
                const updatedRequestData: Partial<RawRequestItem> & { id: string } = {
                    id: formData.id,
                    request_theme: formData.request_theme,
                    request_description: formData.request_description,
                    initiator_id: formData.initiator_id,
                    specialist_id: formData.specialist_id,
                    category_id: formData.category_id,
                    priority_id: formData.priority_id,
                    status_id: formData.status_id,
                    request_created_at: formData.request_created_at?.toISOString(),
                    request_closed_at: formData.request_closed_at?.toISOString()
                };
                await api.updateRequest(updatedRequestData, consumablesPayload);
                addToast('Заявка успешно обновлена!', 'success');
            }
            handleSaveSuccess(formData.id);
        } catch (error: any) {
            console.warn("Validation warning during request save:", error.message);
            throw error;
        }
    };

    const handleValuesChange = (changed: Partial<FormRequestItem>, current: FormRequestItem) => {
        if ('status_id' in changed) {
            const status = directories.statuses.find(s => s.id === changed.status_id);
            if (status?.name === RequestStatus.Closed) {
                return { request_closed_at: new Date() };
            } else if (status?.name === RequestStatus.InProgress || status?.name === RequestStatus.Open) {
                return { request_closed_at: null };
            }
        }
        return {};
    };

    // --- File Handling ---

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file && modalState.currentItem) {
            try {
                const newAttachment = await api.addAttachmentToRequest(modalState.currentItem.id, file);
                setModalAttachments(prev => [...prev, newAttachment]);
                layoutRef.current?.refreshData();
                addToast('Файл успешно загружен!', 'success');
            } catch (err: any) {
                addToast(err.message || 'Ошибка загрузки файла.', 'error');
            } finally {
                if (e.target) e.target.value = '';
            }
        }
    };

    const confirmDeleteFile = async () => {
        if (!fileToDelete) return;
        setIsDeletingFile(true);
        try {
            await api.deleteAttachment(fileToDelete);
            setModalAttachments(prev => prev.filter(att => att.id !== fileToDelete));
            layoutRef.current?.refreshData();
            addToast('Файл удален!', 'success');
            setFileToDelete(null);
        } catch (err: any) {
            addToast(err.message || 'Ошибка удаления файла.', 'error');
        } finally {
            setIsDeletingFile(false);
        }
    };

    // --- Bulk Actions ---

    const handleBulkStatusChange = async (statusId: string) => {
        try {
            await api.updateRequestsStatus(selectedIdsForStatus, statusId);
            addToast(`Статус успешно изменен для ${selectedIdsForStatus.length} заявок`, 'success');
            setIsStatusModalOpen(false);
            setSelectedIdsForStatus([]);
            layoutRef.current?.refreshData();
        } catch (e: any) {
            addToast(e.message || 'Ошибка обновления статуса', 'error');
        }
    };

    const handleArchiveCurrentRequest = async () => {
        if (!modalState.currentItem) return;
        try {
            await api.archiveRequests([modalState.currentItem.id]);
            addToast('Заявка успешно архивирована!', 'success');
            handleSaveSuccess();
        } catch (err: any) {
            addToast(err.message || 'Ошибка архивации', 'error');
        }
    };

    return {
        // State
        userRole,
        isGuest,
        modalState,
        modalAttachments,
        requestHistory,
        isHistoryLoading,
        isStatusModalOpen,
        selectedIdsForStatus,
        fileToDelete,
        isDeletingFile,
        directories,
        allConsumables,

        // Setters
        setIsStatusModalOpen,
        setSelectedIdsForStatus,
        setFileToDelete,

        // Actions
        fetchPageData,
        openModal,
        closeModal,
        handleSaveRequest,
        handleValuesChange,
        handleFileUpload,
        confirmDeleteFile,
        handleBulkStatusChange,
        handleSaveSuccess,
        handleArchiveCurrentRequest
    };
};
