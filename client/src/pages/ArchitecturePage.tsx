
import * as React from 'react';
import DynamicIcon from '../components/icons';
import { IconName } from '../components/icons';

// --- Reusable visual components for diagrams ---

const Section: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className }) => (
    <div className={`bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border dark:border-dark-border ${className}`}>
        <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4">{title}</h3>
        {children}
    </div>
);

const FlowCard: React.FC<{ title: string; icon: IconName; color: string; children: React.ReactNode; widthClass?: string; }> = ({ title, icon, color, children, widthClass = 'w-64' }) => (
    <div className={`flex flex-col items-center p-4 border-2 rounded-lg shadow-sm ${widthClass} bg-white dark:bg-dark-card-bg`} style={{ borderColor: color }}>
        <div className="flex items-center mb-2">
            <DynamicIcon name={icon} className="w-6 h-6 mr-2" style={{ color: color }} />
            <h4 className="font-bold text-text-main dark:text-dark-text-main text-center">{title}</h4>
        </div>
        <div className="text-xs text-text-secondary dark:text-dark-text-secondary text-center w-full">{children}</div>
    </div>
);

const Arrow: React.FC<{ label?: string; direction?: 'col' }> = ({ label, direction }) => (
    <div className={`flex items-center text-gray-400 dark:text-slate-500 ${direction === 'col' ? 'flex-col my-2' : 'flex-row mx-4'}`}>
        <div className={`font-mono text-xs text-center ${direction === 'col' ? 'mb-1' : 'mx-2'}`}>{label}</div>
        <div className="text-3xl font-light">{direction === 'col' ? '↓' : '→'}</div>
    </div>
);

// --- Main Page Component ---

const ArchitecturePage: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800 flex items-start space-x-3">
                <DynamicIcon name="ExclamationTriangleIcon" className="w-6 h-6 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                <div>
                    <h4 className="text-sm font-bold text-blue-800 dark:text-blue-300">Паттерн "Service Layer"</h4>
                    <p className="text-sm text-blue-700 dark:text-blue-200 mt-1">
                        Приложение использует строгую изоляцию бизнес-логики в слое сервисов (`services/api`). 
                        Это позволяет заменить текущую реализацию "In-Memory DB" на реальный HTTP API (REST/GraphQL), 
                        не меняя ни строчки кода в React-компонентах.
                    </p>
                </div>
            </div>

            <Section title="1. High-Level Architecture">
                <div className="flex flex-col items-center p-4 space-y-4 bg-gray-50 dark:bg-dark-content-bg rounded-lg">
                    <div className="flex flex-col md:flex-row items-center justify-center w-full gap-4">
                        <FlowCard title="Presentation Layer" icon="CodeBracketIcon" color="#0EA5E9" widthClass="w-full md:w-64">
                            <p><strong>React 18 + Tailwind</strong></p>
                            <p className="mt-1">Generic Components<br/>(ResourcePageLayout)</p>
                        </FlowCard>
                        <Arrow label="Sync/Async Actions" />
                        <FlowCard title="Service Layer" icon="ServerStackIcon" color="#8B5CF6" widthClass="w-full md:w-64">
                            <p><strong>API Services</strong></p>
                            <p className="mt-1">Business Logic Validation<br/>Cross-module updates</p>
                        </FlowCard>
                        <Arrow label="CRUD Operations" />
                        <FlowCard title="Persistence Layer" icon="DatabaseIcon" color="#F59E0B" widthClass="w-full md:w-64">
                            <p><strong>In-Memory DB</strong></p>
                            <p className="mt-1">LocalStorage Sync<br/>Relational Data Model</p>
                        </FlowCard>
                    </div>
                </div>
            </Section>

            <Section title="2. UI Engine: The Generic Pattern">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-bold text-teal-custom mb-2">ResourcePageLayout.tsx</h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-3">
                            Универсальный компонент-конструктор для построения CRUD-страниц.
                        </p>
                        <ul className="list-disc list-inside text-xs space-y-1 text-text-main dark:text-dark-text-main">
                            <li><strong>Управление состоянием:</strong> Загрузка, Ошибки, Пагинация, Сортировка.</li>
                            <li><strong>Sticky Headers:</strong> Заголовки таблиц зафиксированы для удобства работы с длинными списками.</li>
                            <li><strong>Адаптивность:</strong> Авто-переключение: Таблица (Desktop) / Карточки (Mobile).</li>
                            <li><strong>Действия:</strong> Массовые операции (Архивация/Восстановление), Экспорт.</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-teal-custom mb-2">ResourceFormModal.tsx</h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-3">
                            Универсальное модальное окно для создания/редактирования сущностей.
                        </p>
                        <ul className="list-disc list-inside text-xs space-y-1 text-text-main dark:text-dark-text-main">
                            <li><strong>UX:</strong> Автоматический фокус на первом поле (<code>autoFocus</code>).</li>
                            <li><strong>Вкладки:</strong> Поддержка вкладок (Детали, История, Файлы, Расходники).</li>
                            <li><strong>Валидация:</strong> Встроенная обработка форм и ошибок.</li>
                            <li><strong>Portals:</strong> Рендеринг через React Portal (z-index safe).</li>
                        </ul>
                    </div>
                </div>
            </Section>

            <Section title="3. Безопасность и Состояние">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 mb-2">RBAC (Role-Based Access Control)</h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-3">
                            Многоуровневая система защиты.
                        </p>
                        <ul className="list-disc list-inside text-xs space-y-1 text-text-main dark:text-dark-text-main">
                            <li><strong>ProtectedRoute Wrapper:</strong> Компонент высшего порядка, блокирующий рендеринг защищенных маршрутов на уровне React Router.</li>
                            <li><strong>Context API:</strong> <code>AuthContext</code> мемоизирован (useMemo) для предотвращения лишних ререндеров при смене пользователя.</li>
                            <li><strong>Guest Visibility:</strong> Динамическая конфигурация доступности разделов для роли "Гость".</li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-indigo-600 dark:text-indigo-400 mb-2">Data Persistence & Integrity</h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-3">
                            Обеспечение сохранности данных при обновлениях.
                        </p>
                        <ul className="list-disc list-inside text-xs space-y-1 text-text-main dark:text-dark-text-main">
                            <li><strong>Auto-Migration:</strong> Функция <code>ensureSystemIntegrity</code> при старте проверяет структуру `localStorage` и автоматически добавляет недостающие таблицы или статусы.</li>
                            <li><strong>Atomic Saves:</strong> Синхронная запись состояния после каждой транзакции.</li>
                        </ul>
                    </div>
                </div>
            </Section>

            <Section title="4. Ключевые технические решения">
                <div className="space-y-4 text-text-secondary text-sm leading-relaxed">
                    <div className="border-l-4 border-blue-500 pl-4 py-1">
                        <h4 className="font-bold text-text-main dark:text-dark-text-main">Document Generation Engine</h4>
                        <p>
                            Мощный движок для создания печатных форм (Актов).
                            <br/>
                            1. <strong>Word Export:</strong> Генерирует HTML-верстку на основе таблиц (table-based layout), оптимизированную для MS Word.
                            <br/>
                            2. <strong>PDF Export:</strong> Использует <code>html2canvas</code> для создания снимка DOM и <code>jspdf</code> для упаковки в документ. Скрывает артефакты ввода (borders) при экспорте.
                            <br/>
                            3. <strong>Sequential Numbering:</strong> Использует <code>localStorage</code> для ведения ежедневного счетчика номеров актов в формате <code>INV[Date][Index]</code>.
                        </p>
                    </div>

                    <div className="border-l-4 border-purple-500 pl-4 py-1">
                        <h4 className="font-bold text-text-main dark:text-dark-text-main">Deep Linking System</h4>
                        <p>
                            Система навигации между модулями через URL-параметры.
                            <br/>
                            Использует параметр <code>?viewId=...</code> для автоматического открытия модального окна нужной сущности (Заявки, Актива) сразу после загрузки страницы.
                            Это позволяет создавать прямые ссылки из истории изменений ("Перейти к источнику") или уведомлений.
                        </p>
                    </div>
                    
                    <div className="border-l-4 border-teal-500 pl-4 py-1">
                        <h4 className="font-bold text-text-main dark:text-dark-text-main">Inventory Delta Calculation</h4>
                        <p>
                            Вместо простой перезаписи значений, <code>consumables.api.ts</code> рассчитывает <strong>дельту (разницу)</strong> между старым и новым использованием расходников в заявке. 
                            Это позволяет корректно возвращать товары на склад при удалении заявки или уменьшении количества, гарантируя математическую точность остатков.
                        </p>
                    </div>

                    <div className="border-l-4 border-green-500 pl-4 py-1">
                        <h4 className="font-bold text-text-main dark:text-dark-text-main">Safe Maintenance Projection</h4>
                        <p>
                            Для редактирования серий повторяющихся задач используется метод <code>getMaintenanceTaskById</code>, который выполняет прямой поиск по ID (Lookup). 
                            Это предотвращает ошибки, когда "Мастер-задача" скрыта текущими фильтрами списка (например, фильтр по дате), позволяя безопасно редактировать серию из любого контекста.
                        </p>
                    </div>
                </div>
            </Section>

            <Section title="5. Стек библиотек">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">TailwindCSS</div>
                        <div className="text-xs text-gray-500">Styling & Dark Mode</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">Recharts</div>
                        <div className="text-xs text-gray-500">Data Visualization</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">React Datepicker</div>
                        <div className="text-xs text-gray-500">Inputs & Ranges</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">React Router 6</div>
                        <div className="text-xs text-gray-500">Navigation & Protection</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">jspdf & autotable</div>
                        <div className="text-xs text-gray-500">PDF Generation</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">html2canvas</div>
                        <div className="text-xs text-gray-500">DOM Capture</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">date-fns</div>
                        <div className="text-xs text-gray-500">Date Math & Locale</div>
                    </div>
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded border dark:border-slate-700">
                        <div className="font-bold text-sm">React Colorful</div>
                        <div className="text-xs text-gray-500">Settings Picker</div>
                    </div>
                </div>
            </Section>

            <Section title="6. Руководство по интеграции (Migration Guide)">
                <div className="space-y-6">
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                        В данный момент приложение работает в режиме <strong>Client-Side Simulation</strong>. 
                        Все данные хранятся в <code>localStorage</code> браузера, а сетевые задержки эмулируются функцией <code>simulateRequest</code>. 
                        Ниже представлен пример того, как заменить моковый слой на реальный API вызов.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-slate-900 overflow-hidden">
                            <div className="bg-red-50 dark:bg-red-900/20 px-3 py-2 border-b border-red-100 dark:border-red-900/30">
                                <span className="text-xs font-bold text-red-700 dark:text-red-400">Current (Mock) Implementation</span>
                            </div>
                            <pre className="p-3 text-[10px] sm:text-xs font-mono text-gray-600 dark:text-slate-400 overflow-x-auto">
{`// services/api/requests.api.ts

export const getRequests = (page, filters) => {
  // 1. Filter local array
  const filtered = db.requests.filter(...);
  
  // 2. Simulate network delay
  return simulateRequest({
    data: filtered.slice(start, end),
    totalCount: filtered.length
  });
};`}
                            </pre>
                        </div>

                        <div className="border border-gray-200 dark:border-dark-border rounded-lg bg-gray-50 dark:bg-slate-900 overflow-hidden">
                            <div className="bg-green-50 dark:bg-green-900/20 px-3 py-2 border-b border-green-100 dark:border-green-900/30">
                                <span className="text-xs font-bold text-green-700 dark:text-green-400">Real Backend Implementation</span>
                            </div>
                            <pre className="p-3 text-[10px] sm:text-xs font-mono text-gray-600 dark:text-slate-400 overflow-x-auto">
{`// services/api/requests.api.ts
import axios from 'axios';

export const getRequests = async (page, filters) => {
  // 1. Call real API
  const response = await axios.get('/api/requests', {
    params: { page, ...filters }
  });
  
  // 2. Return data directly
  return response.data; 
};`}
                            </pre>
                        </div>
                    </div>

                    <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-lg border border-yellow-100 dark:border-yellow-900/30">
                        <h5 className="font-bold text-yellow-800 dark:text-yellow-500 text-sm mb-2">План миграции:</h5>
                        <ol className="list-decimal list-inside text-xs text-yellow-700 dark:text-yellow-400 space-y-1">
                            <li>Настроить HTTP-клиент (Axios/Fetch) в <code>services/api/client.ts</code>.</li>
                            <li>Заменить функции в файлах <code>requests.api.ts</code>, <code>equipment.api.ts</code> и др.</li>
                            <li>Удалить зависимости от <code>db</code> и <code>localStorage</code>.</li>
                            <li>UI компоненты не требуют изменений, так как интерфейсы (Typescript Interfaces) остаются прежними.</li>
                        </ol>
                    </div>
                </div>
            </Section>
        </div>
    );
};

export default ArchitecturePage;
