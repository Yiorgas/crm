
import * as React from 'react';
import DynamicIcon from '../components/icons';
import { UserProfileData, ProfileTab } from '../types';
import ChangePasswordModal from '../components/ChangePasswordModal';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../contexts/AuthContext';
import StyledInput from '../components/forms/StyledInput';
import { useToast } from '../contexts/ToastContext';
import { getAuthUrl } from '../utils/helpers';
import * as api from '../services/api';
import { API_BASE_URL } from '../services/api/client';


const profileTabs: ProfileTab[] = [
  { id: 'personalInfo', label: 'Личная информация' },
  { id: 'statistics', label: 'Статистика' },
];

interface InfoFieldProps {
  label: string;
  value: string;
  className?: string;
}

const InfoField: React.FC<InfoFieldProps> = ({ label, value, className }) => (
  <div className={`mb-4 ${className}`}>
    <label className="block text-xs font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{label}</label>
    <p className="text-text-main dark:text-dark-text-main text-sm bg-gray-50 dark:bg-slate-700/50 px-3 py-2.5 rounded-md min-h-[40px] flex items-center border border-gray-200 dark:border-dark-border">{value}</p>
  </div>
);

interface EditableFieldProps {
  label: string;
  value: string;
  name: keyof UserProfileData;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  type?: string;
}

const EditableField: React.FC<EditableFieldProps> = ({ label, value, name, onChange, className, type = 'text' }) => (
  <div className={`mb-4 ${className}`}>
    <label htmlFor={name} className="block text-xs font-medium text-text-secondary dark:text-dark-text-secondary mb-1">{label}</label>
    <StyledInput
      type={type}
      id={name}
      name={name}
      value={value}
      onChange={onChange}
    />
  </div>
);

const ProfilePage: React.FC = () => {
  const { specialist, theme, updateCurrentUser } = useAuth();
  const { addToast } = useToast();
  const [accentColor, setAccentColor] = React.useState('#0176d3');

  // Effect to get the computed accent color for charts
  React.useEffect(() => {
    const dummyEl = document.createElement('div');
    dummyEl.style.color = 'hsl(var(--color-accent))';
    document.body.appendChild(dummyEl);
    const computedColor = window.getComputedStyle(dummyEl).color;
    document.body.removeChild(dummyEl);
    setAccentColor(computedColor);
  }, [theme]);

  const generateInitialState = React.useCallback((): UserProfileData => {
    if (!specialist) {
      return {
        avatarUrl: '', firstName: '', lastName: '', email: '', phone: '',
        position: '', systemRole: '', login: '', registrationDate: '',
      };
    }
    const [firstName, ...lastNameParts] = (specialist.specialist_name || 'Имя Фамилия').split(' ');
    return {
      avatarUrl: specialist.specialist_avatar_url || `https://i.pravatar.cc/128?u=${specialist.id}`,
      firstName: firstName,
      lastName: lastNameParts.join(' '),
      email: specialist.specialist_email,
      phone: specialist.specialist_phone || '',
      position: specialist.specialist_position || 'Специалист HelpDesk',
      systemRole: specialist.specialist_role,
      login: specialist.specialist_login,
      registrationDate: specialist.specialist_last_login_at
        ? new Date(specialist.specialist_last_login_at).toLocaleDateString('ru-RU')
        : 'Неизвестно',
    };
  }, [specialist]);


  const [activeTab, setActiveTab] = React.useState<string>('personalInfo');
  const [userData, setUserData] = React.useState<UserProfileData>(generateInitialState);
  const [editedUserData, setEditedUserData] = React.useState<UserProfileData>(generateInitialState);
  const [isEditing, setIsEditing] = React.useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = React.useState(false);

  const avatarInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const newInitialState = generateInitialState();
    setUserData(newInitialState);
    if (!isEditing) {
      setEditedUserData(newInitialState);
    }
  }, [generateInitialState, isEditing]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setEditedUserData(prev => ({ ...prev, [name]: value as any }));
  };

  const handleSave = async () => {
    try {
      const fullName = `${editedUserData.firstName} ${editedUserData.lastName}`.trim();
      await updateCurrentUser({
        specialist_name: fullName,
        specialist_email: editedUserData.email,
        specialist_phone: editedUserData.phone,
        specialist_avatar_url: editedUserData.avatarUrl,
        specialist_position: editedUserData.position
      });

      setUserData(editedUserData);
      setIsEditing(false);
      addToast('Профиль успешно обновлен!', 'success');
    } catch (error) {
      addToast('Ошибка при обновлении профиля.', 'error');
      console.error(error);
    }
  };

  const handleCancel = () => {
    setEditedUserData(userData);
    setIsEditing(false);
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const url = await api.uploadSpecialistAvatar(file);
        const serverRoot = API_BASE_URL.replace('/api', '');
        setEditedUserData(prev => ({ ...prev, avatarUrl: `${serverRoot}${url}` }));
      } catch (err) {
        addToast('Ошибка при загрузке аватара', 'error');
      }
    }
  };

  const mockBarData = [
    { name: 'Пн', Заявки: 4 }, { name: 'Вт', Заявки: 3 }, { name: 'Ср', Заявки: 5 },
    { name: 'Чт', Заявки: 2 }, { name: 'Пт', Заявки: 6 }, { name: 'Сб', Заявки: 1 },
    { name: 'Вс', Заявки: 0 },
  ];

  const mockPieData = [
    { name: 'Оборудование', value: 40 }, { name: 'ПО', value: 30 },
    { name: 'Сеть', value: 20 }, { name: 'Другое', value: 10 },
  ];
  const PIE_COLORS = ['#0EA5E9', '#8B5CF6', '#F59E0B', '#6B7280'];

  return (
    <div className="space-y-6">
      <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Профиль пользователя</h2>
        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
          Просмотр и редактирование личной информации и статистики.
        </p>
      </div>

      <div className="bg-card-bg dark:bg-dark-card-bg rounded-lg shadow-md">
        <div className="border-b border-gray-200 dark:border-dark-border">
          <nav className="-mb-px flex space-x-4 px-6" aria-label="Tabs">
            {profileTabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none ${activeTab === tab.id ? 'border-teal-custom text-teal-custom' : 'border-transparent text-text-secondary dark:text-dark-text-secondary hover:text-text-main dark:hover:text-dark-text-main hover:border-gray-300 dark:hover:border-slate-600'}`}>
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'personalInfo' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 flex flex-col items-center text-center">
                  <div className="relative mb-4">
                    <img src={getAuthUrl(editedUserData.avatarUrl)} alt="Avatar" className="w-32 h-32 rounded-full object-cover shadow-md" />
                    {isEditing && (
                      <>
                        <button onClick={() => avatarInputRef.current?.click()} className="absolute bottom-0 right-0 bg-teal-custom text-white p-2 rounded-full hover:bg-teal-hover shadow-md">
                          <DynamicIcon name="PencilIcon" className="w-4 h-4" />
                        </button>
                        <input type="file" ref={avatarInputRef} onChange={handleAvatarChange} accept="image/*" className="hidden" />
                      </>
                    )}
                  </div>
                  <h3 className="text-lg font-semibold text-text-main dark:text-dark-text-main">{userData.firstName} {userData.lastName}</h3>
                  <p className="text-sm text-text-secondary dark:text-dark-text-secondary">{userData.position}</p>
                </div>

                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  {isEditing ? (
                    <>
                      <EditableField label="Имя" name="firstName" value={editedUserData.firstName} onChange={handleInputChange} />
                      <EditableField label="Фамилия" name="lastName" value={editedUserData.lastName} onChange={handleInputChange} />
                      <EditableField label="Email" name="email" value={editedUserData.email} onChange={handleInputChange} />
                      <EditableField label="Телефон" name="phone" value={editedUserData.phone} onChange={handleInputChange} />
                    </>
                  ) : (
                    <>
                      <InfoField label="Имя" value={userData.firstName} />
                      <InfoField label="Фамилия" value={userData.lastName} />
                      <InfoField label="Email" value={userData.email} />
                      <InfoField label="Телефон" value={userData.phone} />
                    </>
                  )}
                  <InfoField label="Системная роль" value={userData.systemRole} />
                  <InfoField label="Логин" value={userData.login} />
                  <InfoField label="Дата регистрации" value={userData.registrationDate} className="sm:col-span-2" />
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-dark-border flex flex-col sm:flex-row justify-end items-center gap-3">
                {isEditing ? (
                  <>
                    <button onClick={handleCancel} className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-text-main dark:text-dark-text-main bg-gray-200 hover:bg-gray-300 dark:bg-slate-600 dark:hover:bg-slate-500 rounded-md">Отмена</button>
                    <button onClick={handleSave} className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-teal-custom hover:bg-teal-hover rounded-md">Сохранить</button>
                  </>
                ) : (
                  <>
                    <button onClick={() => setIsPasswordModalOpen(true)} className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-text-main dark:text-dark-text-main bg-gray-200 hover:bg-gray-300 dark:bg-slate-600 dark:hover:bg-slate-500 rounded-md">Изменить пароль</button>
                    <button onClick={() => setIsEditing(true)} className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-teal-custom hover:bg-teal-hover rounded-md">Редактировать профиль</button>
                  </>
                )}
              </div>
            </div>
          )}
          {activeTab === 'statistics' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64">
                <h4 className="text-md font-semibold text-text-main dark:text-dark-text-main mb-2">Активность за неделю</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockBarData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={theme === 'dark' ? '#334155' : '#E5E7EB'} />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: theme === 'dark' ? '#94A3B8' : '#64748B' }} />
                    <YAxis tick={{ fontSize: 12, fill: theme === 'dark' ? '#94A3B8' : '#64748B' }} />
                    <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF', borderRadius: '0.5rem' }} />
                    <Bar dataKey="Заявки" fill={accentColor} radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="h-64">
                <h4 className="text-md font-semibold text-text-main dark:text-dark-text-main mb-2">Категории заявок</h4>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={mockPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={80} fill="#8884d8" label={p => p.name}>
                      {mockPieData.map((entry, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: theme === 'dark' ? '#1E293B' : '#FFFFFF', borderRadius: '0.5rem' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      </div>
      <ChangePasswordModal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} />
    </div>
  );
};

export default ProfilePage;
