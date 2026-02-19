
import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';
import * as api from '../services/api';
import DynamicIcon from '../components/icons';
import { useAuth } from '../contexts/AuthContext';
import StyledInput from '../components/forms/StyledInput';

const LoginPage: React.FC = () => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const { login } = useAuth();
  const navigate = useNavigate(); 

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
        const specialist = await api.authenticateSpecialist(username, password);
        console.log(`Login successful for specialist: ${specialist.specialist_name}, Role: ${specialist.specialist_role}`);
        login(specialist);
        // Navigation is now handled by the App component's useEffect
    } catch (err: any) {
        setError(err.message || 'Неверный логин или пароль.');
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 sm:p-12 bg-gray-100 dark:bg-slate-900">
          <div className="w-full max-w-md">
              <div className="mb-10">
                <Logo />
              </div>
              <div className="bg-white dark:bg-dark-card-bg p-8 sm:p-10 rounded-xl shadow-xl">
                <h1 className="text-2xl font-bold text-text-main dark:text-dark-text-main text-center mb-2">Вход в систему</h1>
                <p className="text-text-secondary dark:text-dark-text-secondary text-sm text-center mb-8">
                  Введите ваши учетные данные для доступа к системе
                </p>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="username" className="block text-sm font-medium text-text-main dark:text-dark-text-main mb-1">
                      Логин
                    </label>
                    <StyledInput
                      id="username"
                      name="username"
                      type="text"
                      autoComplete="username"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Введите ваш логин"
                    />
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-text-main dark:text-dark-text-main mb-1">
                      Пароль
                    </label>
                    <StyledInput
                      id="password"
                      name="password"
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>

                  {error && (
                    <p className="text-sm text-red-600 text-center">{error}</p>
                  )}

                  <div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-teal-custom hover:bg-teal-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-hover transition-colors disabled:opacity-60"
                    >
                      {isLoading && <DynamicIcon name="CogIcon" className="animate-spin w-5 h-5 mr-2" />}
                      {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                  </div>
                </form>
              </div>
              <p className="mt-10 text-center text-xs text-gray-500 dark:text-slate-500">
                © 2025 VolmaxGroup - HelpDesk CRM by Yio
              </p>
            </div>
    </div>
  );
};

export default LoginPage;
