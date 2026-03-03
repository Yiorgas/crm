import { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
    EquipmentItem, FormEquipmentItem, EquipmentItemStatus, SpecialistRole,
    DirectoryItem, Specialist, InitiatorItem, HistoryLogItem,
    PaginatedResponse, RawEquipmentItem, FILTER_ALL
} from '../types';
import * as api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import { parseDateForPicker, prepareDateForRequest, formatDateForApi } from '../utils/helpers';

const PROVIDER_COMPANY_NAME = "ТОО «Volmax Group»";
const CLIENT_COMPANY_NAME = "ТОО «Абди Ибрахим Глобал Фарм»";

export const useEquipmentLogic = (layoutRef: React.RefObject<ResourcePageLayoutRef>) => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const [searchParams, setSearchParams] = useSearchParams();
    const userRole = specialist?.specialist_role || null;
    const isGuest = userRole === SpecialistRole.Guest;

    const [modalState, setModalState] = useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: FormEquipmentItem | null;
    }>({ mode: null, currentItem: null });

    const [directories, setDirectories] = useState<{
        types: DirectoryItem[];
        statuses: DirectoryItem[];
        locations: DirectoryItem[];
    }>({ types: [], statuses: [], locations: [] });

    const [specialists, setSpecialists] = useState<Specialist[]>([]);
    const [initiators, setInitiators] = useState<InitiatorItem[]>([]);
    const [history, setHistory] = useState<HistoryLogItem[]>([]);
    const [isHistoryLoading, setIsHistoryLoading] = useState(false);
    const [certificateData, setCertificateData] = useState<any | null>(null);

    // Load Dependencies
    useEffect(() => {
        const fetchDependencies = async () => {
            try {
                const [fetchedDirectories, fetchedSpecialists, initiatorsResponse] = await Promise.all([
                    api.getDirectories(),
                    api.getSpecialists(),
                    api.getInitiators(1, 1000, { is_archived: 'false' })
                ]);
                setDirectories({
                    types: fetchedDirectories.equipmentTypes,
                    statuses: fetchedDirectories.equipmentStatuses,
                    locations: fetchedDirectories.locations
                });
                setSpecialists(fetchedSpecialists);
                setInitiators(initiatorsResponse.data);
            } catch (err) {
                console.error("Failed to load dependencies", err);
                addToast("Ошибка загрузки справочников", "error");
            }
        };
        fetchDependencies();
    }, []);

    // Deep Linking
    useEffect(() => {
        const viewId = searchParams.get('viewId');
        if (viewId) {
            api.getAssetById(viewId).then(asset => {
                openModal('view', asset);
            }).catch(err => {
                console.error("Asset from URL not found", err);
                addToast("Оборудование по ссылке не найдено", "error");
            });
        }
    }, [searchParams]);

    // History Loading
    useEffect(() => {
        if (modalState.mode === 'view' && modalState.currentItem) {
            setIsHistoryLoading(true);
            api.getHistoryForTarget(modalState.currentItem.id, 'equipment')
                .then(setHistory)
                .catch(console.error)
                .finally(() => setIsHistoryLoading(false));
        }
    }, [modalState.mode, modalState.currentItem]);

    const fetchPageData = useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<EquipmentItem>> => {
        return api.getEquipment(page, pageSize, filters);
    }, []);

    const openModal = (mode: 'view' | 'edit', item: EquipmentItem) => {
        const parsedItem: FormEquipmentItem = {
            ...item,
            equipment_added_at: parseDateForPicker(item.equipment_added_at),
        };
        setModalState({
            mode,
            currentItem: parsedItem
        });
    };

    const openCreateModal = () => {
        const inStockId = directories.statuses.find(s => s.name === EquipmentItemStatus.InStock)?.id;
        setModalState({
            mode: 'new',
            currentItem: {
                equipment_added_at: new Date(),
                status_id: inStockId || '',
                equipment_name: '',
                equipment_inv_number: '',
                equipment_serial_number: '',
                type_id: '',
                location_id: '',
                responsible_id: ''
            } as any
        });
    };

    const handleCloseModal = () => {
        setModalState({ mode: null, currentItem: null });
        setHistory([]);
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
                const refreshed = await api.getAssetById(savedItemId);
                openModal('view', refreshed);
            } catch {
                handleCloseModal();
            }
        } else {
            handleCloseModal();
        }
    };

    const getPersonDetails = (id: string | null, name: string) => {
        if (!id) return { name: "Склад", company: PROVIDER_COMPANY_NAME };
        if (specialists.some(s => s.id === id)) return { name: name, company: PROVIDER_COMPANY_NAME };
        if (initiators.some(i => i.id === id)) return { name: name, company: CLIENT_COMPANY_NAME };
        return { name: name || "Неизвестный", company: CLIENT_COMPANY_NAME };
    };

    const handleSaveAsset = async (formData: FormEquipmentItem, oldData?: FormEquipmentItem | null) => {
        if (!formData.equipment_name?.trim()) { addToast('Введите наименование оборудования', 'warning'); return; }
        if (!formData.type_id) { addToast('Выберите тип оборудования', 'warning'); return; }
        if (!formData.equipment_serial_number?.trim()) { addToast('Введите серийный номер', 'warning'); return; }

        try {
            const addedAt = prepareDateForRequest(formData.equipment_added_at, false);
            const currentUserId = specialist?.id;

            if (modalState.mode === 'new') {
                const newAssetData: Omit<RawEquipmentItem, 'id' | 'created_by_id'> = {
                    equipment_name: formData.equipment_name || '',
                    type_id: formData.type_id,
                    equipment_serial_number: formData.equipment_serial_number || '',
                    status_id: formData.status_id,
                    location_id: formData.location_id,
                    responsible_id: formData.responsible_id || null,
                    equipment_added_at: addedAt || formatDateForApi(new Date(), false)!,
                    equipment_inv_number: formData.equipment_inv_number || '',
                };
                const savedAsset = await api.createAsset(newAssetData, currentUserId);
                addToast('Актив успешно создан!', 'success');

                if (savedAsset.responsible_id) {
                    handleCloseModal();
                    const fromInfo = getPersonDetails(null, "Склад");
                    const toInfo = getPersonDetails(savedAsset.responsible_id, savedAsset.responsible_person_name);
                    setCertificateData({
                        equipment: savedAsset,
                        oldResponsibleName: fromInfo.name, oldResponsibleCompany: fromInfo.company,
                        newResponsibleName: toInfo.name, newResponsibleCompany: toInfo.company,
                        date: new Date(),
                    });
                } else {
                    handleSaveSuccess(savedAsset.id);
                }
            } else {
                const updatedAssetData: Partial<RawEquipmentItem> & { id: string } = {
                    id: formData.id,
                    equipment_name: formData.equipment_name,
                    type_id: formData.type_id,
                    equipment_serial_number: formData.equipment_serial_number,
                    status_id: formData.status_id,
                    location_id: formData.location_id,
                    responsible_id: formData.responsible_id || null,
                    equipment_added_at: addedAt!,
                    equipment_inv_number: formData.equipment_inv_number,
                };
                const savedAsset = await api.updateAsset(updatedAssetData, currentUserId);
                addToast('Актив успешно обновлен!', 'success');

                const responsibleChanged = oldData?.responsible_id !== savedAsset.responsible_id;
                if (responsibleChanged) {
                    const fromInfo = getPersonDetails(oldData?.responsible_id || null, oldData?.responsible_person_name || "Склад");
                    const toInfo = getPersonDetails(savedAsset.responsible_id || null, savedAsset.responsible_person_name);
                    handleCloseModal();
                    setCertificateData({
                        equipment: savedAsset,
                        oldResponsibleName: fromInfo.name, oldResponsibleCompany: fromInfo.company,
                        newResponsibleName: toInfo.name, newResponsibleCompany: toInfo.company,
                        date: new Date(),
                    });
                } else {
                    handleSaveSuccess(formData.id);
                }
            }
        } catch (error: any) {
            console.warn("Validation warning:", error.message);
            throw error;
        }
    };

    const handleValuesChange = (changed: Partial<FormEquipmentItem>) => {
        if ('responsible_id' in changed) {
            const hasResponsible = !!changed.responsible_id;
            let targetStatusName = hasResponsible ? EquipmentItemStatus.Issued : EquipmentItemStatus.InStock;
            const targetStatusId = directories.statuses.find(s => s.name === targetStatusName)?.id;
            if (targetStatusId) return { status_id: targetStatusId };
        }
        if ('status_id' in changed) {
            const status = directories.statuses.find(s => s.id === changed.status_id);
            if (status?.name === EquipmentItemStatus.InStock) return { responsible_id: null };
        }
        return {};
    };

    return {
        userRole, isGuest,
        modalState, directories, specialists, initiators, history, isHistoryLoading, certificateData,
        setCertificateData,
        fetchPageData,
        openModal, openCreateModal, handleCloseModal, handleSaveAsset, handleSaveSuccess, handleValuesChange
    };
};
