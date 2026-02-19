import * as React from 'react';
import DynamicIcon from '../components/icons';
import { InstructionItem, SpecialistRole, InstructionStatus, DirectoryItem, Column, RawInstructionItem, PaginatedResponse } from '../types';
import * as api from '../services/api';
import { API_BASE_URL } from '../services/api/client';
import { getBadgeStyles, formatDateForDisplay } from '../utils/helpers';
import ResourcePageLayout, { ResourcePageLayoutRef } from '../components/ResourcePageLayout';
import ResourceFormModal from '../components/ResourceFormModal';
import { useAuth } from '../contexts/AuthContext';
import { InstructionContentView } from '../components/InstructionContentView';
import StyledInput from '../components/forms/StyledInput';
import StyledSelect from '../components/forms/StyledSelect';
import { useToast } from '../contexts/ToastContext';
import InstructionForm from '../components/forms/InstructionForm';

const InstructionsPage: React.FC = () => {
    const { specialist } = useAuth();
    const { addToast } = useToast();
    const userRole = specialist?.specialist_role || null;
    const layoutRef = React.useRef<ResourcePageLayoutRef>(null);
    const [modalState, setModalState] = React.useState<{
        mode: 'view' | 'edit' | 'new' | null;
        currentItem: InstructionItem | null;
    }>({ mode: null, currentItem: null });

    // Screenshot management state
    const [screenshots, setScreenshots] = React.useState<string[]>([]);
    const [newScreenshotUrl, setNewScreenshotUrl] = React.useState('');

    const [directories, setDirectories] = React.useState<{
        categories: DirectoryItem[];
        statuses: DirectoryItem[];
    }>({ categories: [], statuses: [] });

    const isGuest = userRole === SpecialistRole.Guest;

    React.useEffect(() => {
        const fetchDependencies = async () => {
            const fetchedDirectories = await api.getDirectories();
            setDirectories({
                categories: fetchedDirectories.instructionCategories,
                statuses: fetchedDirectories.instructionStatuses,
            });
        };
        fetchDependencies();
    }, []);

    // Sync screenshots state when modal opens
    React.useEffect(() => {
        if (modalState.currentItem) {
            setScreenshots(modalState.currentItem.screenshots?.map(s => s.screenshot_url) || []);
        } else {
            setScreenshots([]);
        }
        setNewScreenshotUrl('');
    }, [modalState.currentItem, modalState.mode]);

    const fetchPageData = React.useCallback(async (page: number, pageSize: number, filters: Record<string, any>): Promise<PaginatedResponse<InstructionItem>> => {
        return api.getInstructions(page, pageSize, filters);
    }, []);

    const handleCloseModal = () => {
        setModalState({ mode: null, currentItem: null });
    };

    const handleSaveSuccess = () => {
        handleCloseModal();
        layoutRef.current?.refreshData();
    };

    const handleAddScreenshot = () => {
        if (newScreenshotUrl.trim()) {
            setScreenshots([...screenshots, newScreenshotUrl.trim()]);
            setNewScreenshotUrl('');
        }
    };

    const handleRemoveScreenshot = (index: number) => {
        setScreenshots(prev => prev.filter((_, i) => i !== index));
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        for (let i = 0; i < files.length; i++) {
            try {
                const url = await api.uploadInstructionScreenshot(files[i]);
                const serverRoot = API_BASE_URL.replace('/api', '');
                setScreenshots(prev => [...prev, `${serverRoot}${url}`]);
            } catch (err) {
                addToast('Ошибка при загрузке файла', 'error');
            }
        }
    };

    const handleSaveInstruction = async (formData: InstructionItem) => {
        try {
            if (modalState.mode === 'new') {
                const activeStatus = await api.getDirectories().then(dirs => dirs.instructionStatuses.find(s => s.name === InstructionStatus.Active));
                const newInstructionData: Omit<RawInstructionItem, 'id'> = {
                    instruction_title: formData.instruction_title,
                    category_id: formData.category_id,
                    instruction_version: formData.instruction_version,
                    instruction_content: formData.instruction_content,
                    author_id: specialist!.id,
                    status_id: activeStatus?.id || '',
                    instruction_created_at: new Date().toISOString(),
                    instruction_updated_at: new Date().toISOString(),
                };
                // Pass screenshots to create function
                await api.createInstruction(newInstructionData, screenshots);
            } else {
                const updatedData: Partial<RawInstructionItem> & { id: string } = {
                    id: formData.id,
                    instruction_title: formData.instruction_title,
                    instruction_content: formData.instruction_content,
                    category_id: formData.category_id,
                    instruction_version: formData.instruction_version,
                };
                // Pass screenshots to update function
                await api.updateInstruction(updatedData, screenshots);
            }
        } catch (error: any) {
            console.warn("Validation warning during instruction save:", error.message);
            throw error;
        }
    };

    const columns: Column<InstructionItem>[] = [
        { key: 'instruction_title', header: 'Название', render: item => <span className="font-medium max-w-sm truncate" title={item.instruction_title}>{item.instruction_title}</span> },
        { key: 'category_name', header: 'Категория', render: item => <span style={getBadgeStyles(item.category_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.category_name}</span> },
        { key: 'status_name', header: 'Статус', sortKey: 'status_id', render: item => <span style={getBadgeStyles(item.status_color)} className="px-2 py-0.5 text-xs font-semibold rounded-full">{item.status_name}</span> },
        { key: 'author_name', header: 'Автор', className: 'hidden md:table-cell', render: item => item.author_name },
        { key: 'instruction_updated_at', header: 'Обновлено', className: 'hidden lg:table-cell', render: item => formatDateForDisplay(item.instruction_updated_at) },
        { key: 'instruction_version', header: 'Версия', className: 'hidden xl:table-cell', render: item => item.instruction_version },
    ];

    return (
        <>
            <ResourcePageLayout<InstructionItem>
                ref={layoutRef}
                title="Должностные инструкции"
                subtitle="Централизованная база знаний и стандартных операционных процедур (SOP) для команды IT Helpdesk."
                fetchDataFunction={fetchPageData}
                columns={columns}
                userRole={userRole}
                showCheckboxes={false}
                itemActions={{
                    view: item => setModalState({ mode: 'view', currentItem: item }),
                    edit: item => setModalState({ mode: 'edit', currentItem: item }),
                    archive: api.archiveInstruction,
                    restore: api.restoreInstruction,
                }}
                initialFilters={{ searchTerm: '', category: 'Все', status: 'Все' }}
                isArchiveView={(filters) => filters.status === InstructionStatus.Archived}
                renderActionButtons={({ filters }) => (
                    <>
                        {filters.status !== InstructionStatus.Archived && (
                            <button onClick={() => setModalState({ mode: 'new', currentItem: null })} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap bg-teal-custom text-white hover:bg-teal-hover disabled:opacity-50" disabled={isGuest}>
                                <DynamicIcon name="PlusIcon" className="w-4 h-4" />
                                <span>Новая инструкция</span>
                            </button>
                        )}
                    </>
                )}
                renderFilters={({ filters, handleFilterChange }) => {
                    return (
                        <>
                            <td className="p-2 align-top"><StyledInput type="text" name="searchTerm" placeholder="Поиск по названию..." value={filters.searchTerm} onChange={handleFilterChange} /></td>
                            <td className="p-2 align-top"><StyledSelect name="category" value={filters.category} onChange={handleFilterChange}><option value="Все">Все</option>{directories.categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}</StyledSelect></td>
                            <td className="p-2 align-top"><StyledSelect name="status" value={filters.status} onChange={handleFilterChange}><option value="Все">Все</option>{directories.statuses.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}</StyledSelect></td>
                            <td className="p-2 align-top hidden md:table-cell"></td>
                            <td className="p-2 align-top hidden lg:table-cell"></td>
                            <td className="p-2 align-top hidden xl:table-cell"></td>
                        </>
                    )
                }}
            />
            {modalState.mode && (
                <ResourceFormModal<InstructionItem>
                    isOpen={!!modalState.mode}
                    initialMode={modalState.mode}
                    itemData={modalState.currentItem}
                    onClose={handleCloseModal}
                    onSave={(formData) => handleSaveInstruction(formData)}
                    onSaveSuccess={handleSaveSuccess}
                    onArchive={() => {
                        if (modalState.currentItem) {
                            api.archiveInstruction([modalState.currentItem.id]).then(() => {
                                addToast('Инструкция успешно архивирована!', 'success');
                                handleSaveSuccess();
                            });
                        }
                    }}
                    titleConfig={{
                        view: modalState.currentItem?.instruction_title,
                        edit: 'Редактирование инструкции',
                        new: 'Новая инструкция',
                    }}
                    userRole={userRole}
                    tabs={modalState.mode === 'view' ? ['details'] : ['details', 'screenshots']}
                    renderViewForm={(item) => <InstructionContentView instruction={item} />}
                    renderDetailsForm={({ formData, handleChange, mode }) => (
                        <InstructionForm
                            formData={formData}
                            onChange={handleChange}
                            onFileChange={handleFileUpload}
                            directories={directories}
                            mode={mode}
                        />
                    )}
                    renderTabContent={(tabId) => {
                        if (tabId === 'screenshots') {
                            return (
                                <div className="space-y-4">
                                    <div className="flex gap-2">
                                        <StyledInput
                                            placeholder="Вставьте URL изображения (https://...)"
                                            value={newScreenshotUrl}
                                            onChange={(e) => setNewScreenshotUrl(e.target.value)}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleAddScreenshot}
                                            disabled={!newScreenshotUrl}
                                            className="px-4 py-2 bg-teal-custom text-white rounded-md hover:bg-teal-hover disabled:opacity-50"
                                        >
                                            Добавить
                                        </button>
                                    </div>
                                    <p className="text-xs text-text-secondary dark:text-dark-text-secondary">
                                        Для демонстрации используйте прямые ссылки на изображения (например, с Imgur).
                                    </p>

                                    {screenshots.length > 0 ? (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                                            {screenshots.map((url, idx) => (
                                                <div key={idx} className="relative group border border-gray-200 dark:border-dark-border rounded-lg overflow-hidden bg-gray-50 dark:bg-slate-800">
                                                    <img src={url} alt={`Screenshot ${idx + 1}`} className="w-full h-32 object-cover" />
                                                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleRemoveScreenshot(idx)}
                                                            className="p-2 bg-red-600 text-white rounded-full hover:bg-red-700"
                                                        >
                                                            <DynamicIcon name="TrashIcon" className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-8 text-text-secondary dark:text-dark-text-secondary border-2 border-dashed border-gray-200 dark:border-dark-border rounded-lg">
                                            Скриншоты не добавлены.
                                        </div>
                                    )}
                                </div>
                            )
                        }
                        return null;
                    }}
                />
            )}
        </>
    );
};

export default InstructionsPage;