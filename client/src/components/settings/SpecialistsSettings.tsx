

import * as React from 'react';
import DynamicIcon from '../icons';
import { Specialist, SpecialistRole, SpecialistStatus } from '../../types';
import SpecialistFormModal, { SpecialistFormData } from '../UserFormModal';
import ConfirmModal from '../ConfirmModal';
import * as api from '../../services/api';
import { getUserStatusClass, getAuthUrl } from '../../utils/helpers';
import StyledInput from '../forms/StyledInput';
import StyledSelect from '../forms/StyledSelect';
import { useToast } from '../../contexts/ToastContext';

const SpecialistsSettings: React.FC = () => {
    const { addToast } = useToast();
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [specialistsData, setSpecialistsData] = React.useState<Specialist[]>([]);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [selectedRole, setSelectedRole] = React.useState<SpecialistRole | 'Все'>('Все');
    const [isSpecialistModalOpen, setIsSpecialistModalOpen] = React.useState(false);
    const [editingSpecialist, setEditingSpecialist] = React.useState<Specialist | null>(null);

    // Check for Deep Linking (viewId in URL)
    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const viewId = params.get('viewId');
        if (viewId && !isSpecialistModalOpen) {
            api.getSpecialistById(viewId).then(spec => {
                handleOpenSpecialistModal(spec);
            }).catch(err => {
                console.error("Specialist from URL not found", err);
            });
        }
    }, []);

    // Deletion state
    const [deletingId, setDeletingId] = React.useState<string | null>(null);
    const [isDeleting, setIsDeleting] = React.useState(false);

    const fetchSpecialists = React.useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const specialists = await api.getSpecialists();
            setSpecialistsData(specialists);
        } catch (err) {
            setError('Не удалось загрузить специалистов.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    React.useEffect(() => {
        fetchSpecialists();
    }, [fetchSpecialists]);

    const handleSaveSpecialist = async (data: SpecialistFormData) => {
        try {
            if (data.id) {
                await api.updateSpecialist({
                    id: data.id,
                    specialist_name: data.name,
                    specialist_email: data.email,
                    specialist_login: data.login,
                    specialist_phone: data.phone,
                    specialist_role: data.role,
                    specialist_status: data.status,
                    ...(data.password && { specialist_password_hash: data.password })
                });
                addToast('Данные специалиста обновлены', 'success');
            } else {
                await api.createSpecialist({
                    specialist_name: data.name,
                    specialist_email: data.email,
                    specialist_login: data.login,
                    specialist_phone: data.phone,
                    specialist_role: data.role,
                    specialist_status: data.status,
                    specialist_password_hash: data.password!
                });
                addToast('Специалист создан', 'success');
            }
            setIsSpecialistModalOpen(false);
            fetchSpecialists();
        } catch (err: any) {
            console.error("Failed to save specialist", err);
            throw err;
        }
    };

    const handleDeleteSpecialist = async () => {
        if (!deletingId) return;
        setIsDeleting(true);
        try {
            await api.deleteSpecialist(deletingId);
            addToast('Специалист удален', 'success');
            setDeletingId(null);
            fetchSpecialists();
        } catch (err) {
            addToast('Ошибка при удалении специалиста', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleOpenSpecialistModal = (spec: Specialist | null) => {
        setEditingSpecialist(spec);
        setIsSpecialistModalOpen(true);
    };

    const filteredSpecialists = specialistsData
        .filter(s => selectedRole === 'Все' || s.specialist_role === selectedRole)
        .filter(s => s.specialist_name.toLowerCase().includes(searchTerm.toLowerCase()) || s.specialist_email.toLowerCase().includes(searchTerm.toLowerCase()));

    if (isLoading) {
        return <div className="text-center py-10"><DynamicIcon name="CogIcon" className="w-8 h-8 mx-auto animate-spin text-gray-400" /></div>;
    }

    if (error) {
        return <div className="text-center py-10 text-red-500">{error}</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4 flex-wrap gap-2">
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <StyledInput type="text" placeholder="Поиск по имени или email..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pl-10 w-64" />
                        <DynamicIcon name="SearchIcon" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    </div>
                    <StyledSelect value={selectedRole} onChange={e => setSelectedRole(e.target.value as SpecialistRole | 'Все')}>
                        <option value="Все">Все роли</option>
                        {Object.values(SpecialistRole).map(role => <option key={role} value={role}>{role}</option>)}
                    </StyledSelect>
                </div>
                <button onClick={() => handleOpenSpecialistModal(null)} className="flex items-center space-x-2 px-4 py-2 text-sm font-medium rounded-md transition-colors bg-teal-custom text-white hover:bg-teal-hover">
                    <DynamicIcon name="UserPlusIcon" className="w-5 h-5" />
                    <span>Добавить специалиста</span>
                </button>
            </div>
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white dark:bg-dark-card-bg rounded-lg shadow">
                    <thead className="bg-gray-50 dark:bg-slate-800">
                        <tr className="bg-gray-50 dark:bg-slate-800">
                            <th className="p-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Имя</th>
                            <th className="p-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Роль</th>
                            <th className="p-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Статус</th>
                            <th className="p-3 text-left text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Последний вход</th>
                            <th className="p-3 text-center text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Действия</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                        {filteredSpecialists.map(s => (
                            <tr key={s.id}>
                                <td className="p-3">
                                    <div className="flex items-center">
                                        <img src={getAuthUrl(s.specialist_avatar_url) || `https://i.pravatar.cc/40?u=${s.id}`} alt={s.specialist_name} className="w-10 h-10 rounded-full mr-3" />
                                        <div>
                                            <p className="font-semibold text-text-main dark:text-dark-text-main">{s.specialist_name}</p>
                                            <p className="text-xs text-text-secondary dark:text-dark-text-secondary">{s.specialist_email}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-3 text-sm text-text-secondary dark:text-dark-text-secondary">{s.specialist_role}</td>
                                <td className="p-3"><span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${getUserStatusClass(s.specialist_status)}`}>{s.specialist_status}</span></td>
                                <td className="p-3 text-sm text-text-secondary dark:text-dark-text-secondary">{new Date(s.specialist_last_login_at).toLocaleString()}</td>
                                <td className="p-3 text-center">
                                    <div className="flex justify-center items-center gap-2">
                                        <button aria-label="Редактировать" onClick={() => handleOpenSpecialistModal(s)} className="p-1 text-gray-400 dark:text-slate-500 hover:text-teal-custom dark:hover:text-teal-custom rounded-full transition-colors"><DynamicIcon name="PencilIcon" className="w-5 h-5" /></button>
                                        <button aria-label="Удалить" onClick={() => setDeletingId(s.id)} className="p-1 text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 rounded-full transition-colors"><DynamicIcon name="TrashIcon" className="w-5 h-5" /></button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isSpecialistModalOpen && (
                <SpecialistFormModal
                    isOpen={isSpecialistModalOpen}
                    onClose={() => setIsSpecialistModalOpen(false)}
                    onSave={handleSaveSpecialist}
                    currentSpecialist={editingSpecialist}
                />
            )}

            <ConfirmModal
                isOpen={!!deletingId}
                onClose={() => setDeletingId(null)}
                onConfirm={handleDeleteSpecialist}
                title="Удалить специалиста?"
                message="Вы уверены, что хотите удалить этого специалиста? Это действие может повлиять на отображение истории его действий."
                type="danger"
                isLoading={isDeleting}
                confirmLabel="Удалить"
            />
        </div>
    );
};

export default SpecialistsSettings;