import React from 'react';
import DynamicIcon, { IconName } from '../components/icons';

export interface DocSection {
    id: string;
    title: string;
    icon: IconName;
    content: React.ReactNode;
}

// Helper component for mimicking screenshots
const MockScreenshot: React.FC<{ text: string; height?: string }> = ({ text, height = "h-64" }) => (
    <div className={`w-full ${height} bg-gray-200 dark:bg-slate-700 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-gray-400 dark:border-slate-500 my-6 group relative overflow-hidden transition-all hover:border-teal-custom dark:hover:border-teal-custom`}>
        <DynamicIcon name="PhotoIcon" className="w-12 h-12 text-gray-400 dark:text-slate-500 mb-2 group-hover:text-teal-custom transition-colors" />
        <span className="text-gray-500 dark:text-slate-400 font-medium text-center px-4 group-hover:text-teal-custom transition-colors select-none">{text}</span>
    </div>
);

// Helper for Info blocks
const InfoBlock: React.FC<{ type: 'info' | 'warning' | 'tip'; children: React.ReactNode }> = ({ type, children }) => {
    const styles = {
        info: "bg-blue-50 dark:bg-blue-900/20 border-blue-500 text-blue-800 dark:text-blue-200",
        warning: "bg-yellow-50 dark:bg-yellow-900/20 border-yellow-500 text-yellow-800 dark:text-yellow-200",
        tip: "bg-green-50 dark:bg-green-900/20 border-green-500 text-green-800 dark:text-green-200",
    };
    const icons: Record<string, IconName> = { info: 'BellIcon', warning: 'ExclamationTriangleIcon', tip: 'CheckCircleIcon' };

    return (
        <div className={`border-l-4 p-4 rounded-r my-4 flex items-start space-x-3 ${styles[type]}`}>
            <DynamicIcon name={icons[type]} className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="text-sm leading-relaxed">{children}</div>
        </div>
    );
};

export const docsSections: DocSection[] = [
    {
        id: 'intro',
        title: 'Главная (Дашборд)',
        icon: 'HomeIcon',
        content: (
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Главная страница (Дашборд)</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Это командный центр системы (Dashboard). Страница предназначена для мгновенной оценки оперативной обстановки в IT-отделе.
                        Она агрегирует данные из всех модулей (Заявки, Оборудование, Расходники) и предоставляет аналитику в реальном времени.
                    </p>
                </div>

                <MockScreenshot text="Скриншот: Интерактивный дашборд с графиками" height="h-80" />

                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4">1. Ключевые показатели (KPI) и Динамика</h3>
                    <p className="text-text-secondary dark:text-dark-text-secondary mb-3">
                        Верхняя секция содержит сводные карточки и график активности. Данные обновляются автоматически при открытии страницы.
                    </p>
                    <ul className="list-disc list-inside text-text-secondary dark:text-dark-text-secondary space-y-2 mb-4">
                        <li><strong>Всего заявок:</strong> Общее количество обращений в системе (исключая архивированные).</li>
                        <li><strong>Открытых:</strong> Новые заявки, требующие реакции (статус "Открыта").</li>
                        <li><strong>В работе:</strong> Заявки, над которыми сейчас трудятся специалисты.</li>
                        <li><strong>Закрытых:</strong> Успешно решенные инциденты.</li>
                    </ul>
                    <div className="bg-white dark:bg-dark-card-bg p-4 rounded border dark:border-dark-border">
                        <h4 className="font-bold text-teal-custom mb-2 flex items-center">
                            <DynamicIcon name="CalendarIcon" className="w-4 h-4 mr-2" />
                            Фильтр по дате
                        </h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                            В правом верхнем углу блока статистики находится виджет выбора периода ("За все время" по умолчанию).
                            При выборе дат (например, "с 1 по 30 апреля") <strong>пересчитываются все цифры KPI и перестраивается столбчатая диаграмма</strong>.
                        </p>
                    </div>
                </div>

                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4">2. Сводная аналитика (Виджеты)</h3>
                    <p className="text-text-secondary dark:text-dark-text-secondary mb-3">
                        Нижняя часть страницы разделена на три интерактивных виджета с круговыми диаграммами (Pie Charts). Каждый виджет отвечает за свой домен данных.
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
                        <div className="p-4 border rounded dark:border-dark-border bg-gray-50 dark:bg-slate-800">
                            <span className="font-bold text-blue-600 block mb-2 text-lg">Заявки</span>
                            <p className="text-xs text-text-secondary dark:text-dark-text-secondary mb-3">Анализ потока обращений.</p>
                            <div className="text-xs space-y-1">
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">📂 По категории (Принтеры, Сеть...)</span>
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">🔄 По статусу</span>
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">👤 По специалисту (Нагрузка)</span>
                            </div>
                        </div>

                        <div className="p-4 border rounded dark:border-dark-border bg-gray-50 dark:bg-slate-800">
                            <span className="font-bold text-green-600 block mb-2 text-lg">Оборудование</span>
                            <p className="text-xs text-text-secondary dark:text-dark-text-secondary mb-3">Состояние парка техники.</p>
                            <div className="text-xs space-y-1">
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">💻 По типу (Ноутбук, Монитор...)</span>
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">📊 По статусу (На складе, Выдано)</span>
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">📍 По месту (Офис, Склад)</span>
                            </div>
                        </div>

                        <div className="p-4 border rounded dark:border-dark-border bg-gray-50 dark:bg-slate-800">
                            <span className="font-bold text-indigo-600 block mb-2 text-lg">Расходники</span>
                            <p className="text-xs text-text-secondary dark:text-dark-text-secondary mb-3">Контроль склада.</p>
                            <div className="text-xs space-y-1">
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">📦 По типу</span>
                                <span className="block px-2 py-1 bg-white dark:bg-slate-700 rounded border dark:border-slate-600">📍 По месту хранения</span>
                            </div>
                        </div>
                    </div>
                </div>

                <InfoBlock type="tip">
                    <strong>Как использовать:</strong> Нажимайте на кнопки переключения внутри каждого виджета (например, "Категория" или "Статус").
                    Диаграмма перестроится мгновенно без перезагрузки страницы. Наведите курсор на сегмент диаграммы, чтобы увидеть точное количество и название.
                </InfoBlock>
            </div>
        )
    },
    {
        id: 'search',
        title: 'Глобальный поиск',
        icon: 'SearchIcon',
        content: (
            <div className="space-y-6">
                {/* Intro */}
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Глобальный поиск</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Универсальный инструмент навигации, расположенный в центре верхней панели (Header).
                        Он позволяет мгновенно находить объекты в системе, не переходя в конкретные разделы и не настраивая фильтры вручную.
                        Поиск агрегирует данные из четырех основных модулей системы в единый список результатов.
                    </p>
                </div>

                <MockScreenshot text="Скриншот: Выпадающий список с результатами поиска" height="h-40" />

                {/* Scope */}
                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4">Область поиска</h3>
                    <p className="text-text-secondary dark:text-dark-text-secondary mb-3">
                        Система индексирует данные "на лету". Для начала поиска достаточно ввести <strong>минимум 2 символа</strong>.
                        Алгоритм проверяет совпадения по следующим полям:
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white dark:bg-dark-card-bg p-4 rounded border dark:border-dark-border">
                            <div className="flex items-center mb-2">
                                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full mr-2"><DynamicIcon name="RequestsIcon" className="w-4 h-4 text-blue-600" /></div>
                                <span className="font-bold text-text-main dark:text-dark-text-main">Заявки</span>
                            </div>
                            <ul className="list-disc list-inside text-sm text-text-secondary dark:text-dark-text-secondary">
                                <li>Номер заявки (напр. <code>2025-001</code>)</li>
                                <li>Тема обращения (напр. <code>принтер</code>)</li>
                            </ul>
                        </div>
                        <div className="bg-white dark:bg-dark-card-bg p-4 rounded border dark:border-dark-border">
                            <div className="flex items-center mb-2">
                                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full mr-2"><DynamicIcon name="EquipmentIcon" className="w-4 h-4 text-green-600" /></div>
                                <span className="font-bold text-text-main dark:text-dark-text-main">Оборудование</span>
                            </div>
                            <ul className="list-disc list-inside text-sm text-text-secondary dark:text-dark-text-secondary">
                                <li>Наименование (напр. <code>ThinkPad</code>)</li>
                                <li>Инвентарный номер (напр. <code>VOL-NB-01</code>)</li>
                                <li>Серийный номер (S/N)</li>
                            </ul>
                        </div>
                        <div className="bg-white dark:bg-dark-card-bg p-4 rounded border dark:border-dark-border">
                            <div className="flex items-center mb-2">
                                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-full mr-2"><DynamicIcon name="ConsumablesIcon" className="w-4 h-4 text-indigo-600" /></div>
                                <span className="font-bold text-text-main dark:text-dark-text-main">Расходники</span>
                            </div>
                            <ul className="list-disc list-inside text-sm text-text-secondary dark:text-dark-text-secondary">
                                <li>Название (напр. <code>Бумага A4</code>, <code>Картридж</code>)</li>
                            </ul>
                        </div>
                        <div className="bg-white dark:bg-dark-card-bg p-4 rounded border dark:border-dark-border">
                            <div className="flex items-center mb-2">
                                <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full mr-2"><DynamicIcon name="UserCircleIcon" className="w-4 h-4 text-purple-600" /></div>
                                <span className="font-bold text-text-main dark:text-dark-text-main">Люди</span>
                            </div>
                            <ul className="list-disc list-inside text-sm text-text-secondary dark:text-dark-text-secondary">
                                <li>Имя специалиста (напр. <code>Иван</code>)</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Mobile */}
                <InfoBlock type="info">
                    <strong>Мобильная версия:</strong> На экранах смартфонов строка поиска скрыта для экономии места.
                    Нажмите на иконку <DynamicIcon name="SearchIcon" className="w-4 h-4 inline mx-1" /> в шапке, чтобы открыть полноэкранный интерфейс поиска.
                    Поле ввода автоматически получит фокус, и вы сразу сможете начать печатать.
                </InfoBlock>
            </div>
        )
    },
    {
        id: 'requests',
        title: 'Заявки (Service Desk)',
        icon: 'RequestsIcon',
        content: (
            <div className="space-y-8">
                {/* Header */}
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Управление заявками</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Основной рабочий инструмент Service Desk. Этот раздел предназначен для регистрации, обработки, отслеживания и закрытия обращений пользователей.
                        Здесь агрегируется вся информация об инцидентах, ответственных лицах и затраченных ресурсах.
                    </p>
                </div>

                <MockScreenshot text="Скриншот: Таблица заявок с панелью фильтров и чекбоксами" height="h-64" />

                {/* Step-by-step Guide */}
                <div>
                    <h3 className="text-2xl font-bold text-text-main dark:text-dark-text-main mb-6">Пошаговое руководство</h3>

                    <div className="space-y-6">
                        <div className="border border-gray-200 dark:border-dark-border rounded-lg p-5 bg-white dark:bg-dark-card-bg">
                            <h4 className="font-bold text-lg text-teal-custom mb-2">1. Создание новой заявки</h4>
                            <ol className="list-decimal list-inside space-y-2 text-text-secondary dark:text-dark-text-secondary text-sm">
                                <li>Нажмите кнопку <strong>"Новая заявка"</strong> в правом верхнем углу.</li>
                                <li>Заполните обязательные поля, отмеченные <span className="text-red-500">*</span> (Тема, Инициатор, Специалист, Категория).</li>
                                <li>Если заявка срочная, измените <strong>Приоритет</strong> (по умолчанию "Средний").</li>
                                <li><strong>Auto-Focus:</strong> Курсор автоматически встанет в поле "Тема" для быстрого ввода.</li>
                            </ol>
                        </div>

                        <div className="border border-gray-200 dark:border-dark-border rounded-lg p-5 bg-white dark:bg-dark-card-bg">
                            <h4 className="font-bold text-lg text-green-600 mb-2">2. Закрытие заявки (Автоматизация)</h4>
                            <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-3">
                                Система поддерживает автоматическое управление датой закрытия для экономии времени.
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-text-secondary dark:text-dark-text-secondary text-sm">
                                <li>В окне редактирования измените статус на <strong>"Закрыта"</strong>.</li>
                                <li>Поле "Дата закрытия" появится и заполнится <strong>автоматически</strong> текущим временем.</li>
                                <li>Если вы передумали и вернули статус <strong>"В работе"</strong>, дата закрытия автоматически очистится.</li>
                            </ul>
                        </div>

                        <div className="border border-gray-200 dark:border-dark-border rounded-lg p-5 bg-white dark:bg-dark-card-bg">
                            <h4 className="font-bold text-lg text-blue-600 mb-2">3. Работа с расходниками</h4>
                            <p className="text-sm text-text-secondary dark:text-dark-text-secondary mb-3">
                                В системе реализована интеллектуальная связь между заявками и складом.
                            </p>
                            <ul className="list-disc list-inside space-y-2 text-text-secondary dark:text-dark-text-secondary text-sm mt-2">
                                <li>Перейдите на вкладку "Расходники" (доступна всегда).</li>
                                <li>Выберите материал и укажите количество.</li>
                                <li>При сохранении заявки указанное количество будет списано со склада.</li>
                                <li><strong>Smart Delta:</strong> Если вы отредактируете заявку и измените количество с 5 на 3, система вернет 2 единицы на склад автоматически.</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <InfoBlock type="info">
                    <strong>Массовое закрытие:</strong> Выделите несколько заявок галочками {'->'} нажмите кнопку <strong>"Сменить статус"</strong> {'->'} выберите "Закрыта". Дата закрытия проставится автоматически для всех выбранных записей.
                </InfoBlock>
            </div>
        )
    },
    {
        id: 'equipment',
        title: 'Оборудование и Активы',
        icon: 'EquipmentIcon',
        content: (
            <div className="space-y-8">
                {/* Intro */}
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Управление оборудованием (CMDB)</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Этот модуль представляет собой реестр материальных активов компании (Configuration Management Database).
                        Здесь ведется полный учет жизненного цикла техники: от поступления на склад и выдачи сотруднику до ремонта и списания.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-dark-card-bg p-5 rounded-lg border dark:border-dark-border">
                        <h4 className="font-bold text-lg text-teal-custom mb-2 flex items-center">
                            <DynamicIcon name="UserCircleIcon" className="w-5 h-5 mr-2" />
                            Авто-статусы
                        </h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                            При выборе ответственного лица статус автоматически меняется на "Выдано". При очистке поля ответственного — на "На складе".
                        </p>
                    </div>
                    <div className="bg-white dark:bg-dark-card-bg p-5 rounded-lg border dark:border-dark-border">
                        <h4 className="font-bold text-lg text-blue-600 mb-2 flex items-center">
                            <DynamicIcon name="DocumentDuplicateIcon" className="w-5 h-5 mr-2" />
                            Генерация Актов
                        </h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                            При смене ответственного система автоматически формирует редактируемый <strong>Акт приема-передачи</strong> для печати.
                        </p>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'maintenance',
        title: 'Техработы (ППР)',
        icon: 'WrenchScrewdriverIcon',
        content: (
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Планово-предупредительные работы</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Модуль для планирования регулярного обслуживания.
                    </p>
                </div>

                <div className="bg-blue-50 dark:bg-blue-900/20 p-5 rounded-lg border border-blue-200 dark:border-blue-800 mb-6">
                    <h4 className="text-lg font-bold text-blue-800 dark:text-blue-300 mb-2 flex items-center">
                        <DynamicIcon name="SparklesIcon" className="w-5 h-5 mr-2" />
                        Безопасное редактирование серий
                    </h4>
                    <p className="text-sm text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Система использует алгоритм <strong>Safe Lookup</strong>. Даже если "Мастер-задача" скрыта текущими фильтрами (например, вы фильтруете по исполнителю, а мастер назначен на другого),
                        при редактировании серии система корректно подгрузит родительскую задачу и позволит внести изменения.
                    </p>
                </div>
            </div>
        )
    },
    {
        id: 'settings',
        title: 'Настройки',
        icon: 'SettingsIcon',
        content: (
            <div className="space-y-8">
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Настройки системы</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Управление пользователями, справочниками и внешним видом.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div className="bg-white dark:bg-dark-card-bg p-5 rounded-lg border dark:border-dark-border">
                        <h4 className="font-bold text-lg text-purple-600 mb-2 flex items-center">
                            <DynamicIcon name="PhotoIcon" className="w-5 h-5 mr-2" />
                            Branding
                        </h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                            Настройте название компании, логотип и акцентный цвет (Teal, Blue, etc.).
                            Настройки сохраняются локально для каждого браузера.
                        </p>
                    </div>
                    <div className="bg-white dark:bg-dark-card-bg p-5 rounded-lg border dark:border-dark-border">
                        <h4 className="font-bold text-lg text-orange-600 mb-2 flex items-center">
                            <DynamicIcon name="ServerStackIcon" className="w-5 h-5 mr-2" />
                            Data Integrity
                        </h4>
                        <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                            Система автоматически проверяет целостность данных при запуске. Если структура БД обновилась, старые данные будут мигрированы автоматически без потерь.
                        </p>
                    </div>
                </div>
            </div>
        )
    },
    {
        id: 'architecture',
        title: 'Архитектура системы',
        icon: 'ServerStackIcon',
        content: (
            <div className="space-y-10">
                {/* Header */}
                <div>
                    <h2 className="text-3xl font-bold text-text-main dark:text-dark-text-main mb-3">Архитектура и Бэкенд</h2>
                    <p className="text-lg text-text-secondary dark:text-dark-text-secondary leading-relaxed">
                        Эта страница объясняет, как устроена система «под капотом». Даже если вы не программист — здесь всё показано простыми схемами.
                        Понимание архитектуры помогает быстрее находить причину проблем и эффективнее общаться с разработчиками.
                    </p>
                </div>

                {/* ====== VISUAL DIAGRAM 1: 3-Tier Architecture ====== */}
                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4 flex items-center">
                        <DynamicIcon name="LayersIcon" className="w-5 h-5 mr-2 text-teal-custom" />
                        Как устроена система (3 уровня)
                    </h3>
                    <p className="text-text-secondary dark:text-dark-text-secondary mb-6">
                        Система разделена на три слоя. Каждый слой выполняет свою роль. Это как здание: фундамент, стены и крыша.
                    </p>

                    {/* Visual 3-tier diagram */}
                    <div className="max-w-2xl mx-auto space-y-0">
                        {/* Tier 1: Frontend */}
                        <div className="relative">
                            <div className="bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-t-2xl p-6 shadow-lg">
                                <div className="flex items-center mb-2">
                                    <DynamicIcon name="GlobeAltIcon" className="w-7 h-7 mr-3" />
                                    <span className="text-xl font-bold">🖥️ Интерфейс (Frontend)</span>
                                </div>
                                <p className="text-sm text-blue-100">То, что вы видите в браузере. Кнопки, таблицы, графики.</p>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">React</span>
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">TypeScript</span>
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">Vite</span>
                                </div>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-0.5 h-6 bg-gray-300 dark:bg-slate-600"></div>
                            </div>
                            <div className="flex justify-center -my-1">
                                <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200 text-xs font-bold rounded-full border border-yellow-300 dark:border-yellow-700 z-10">
                                    HTTP запросы / WebSocket
                                </span>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-0.5 h-6 bg-gray-300 dark:bg-slate-600"></div>
                            </div>
                        </div>

                        {/* Tier 2: Backend */}
                        <div className="relative">
                            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-6 shadow-lg">
                                <div className="flex items-center mb-2">
                                    <DynamicIcon name="ServerStackIcon" className="w-7 h-7 mr-3" />
                                    <span className="text-xl font-bold">⚙️ Сервер (Backend)</span>
                                </div>
                                <p className="text-sm text-emerald-100">«Мозг» системы. Обрабатывает запросы, проверяет права, считает данные.</p>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">Node.js</span>
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">Express</span>
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">Socket.IO</span>
                                </div>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-0.5 h-6 bg-gray-300 dark:bg-slate-600"></div>
                            </div>
                            <div className="flex justify-center -my-1">
                                <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 text-xs font-bold rounded-full border border-purple-300 dark:border-purple-700 z-10">
                                    SQL запросы
                                </span>
                            </div>
                            <div className="flex justify-center">
                                <div className="w-0.5 h-6 bg-gray-300 dark:bg-slate-600"></div>
                            </div>
                        </div>

                        {/* Tier 3: Database */}
                        <div>
                            <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-b-2xl p-6 shadow-lg">
                                <div className="flex items-center mb-2">
                                    <DynamicIcon name="DatabaseIcon" className="w-7 h-7 mr-3" />
                                    <span className="text-xl font-bold">💾 База данных (Database)</span>
                                </div>
                                <p className="text-sm text-violet-100">Хранилище всех данных: заявки, оборудование, пользователи, история.</p>
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <span className="px-2 py-1 bg-white/20 rounded text-xs font-medium">PostgreSQL</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <InfoBlock type="info">
                    <strong>Простым языком:</strong> Когда вы нажимаете кнопку «Создать заявку», ваш браузер (Интерфейс) отправляет запрос на Сервер.
                    Сервер проверяет ваши права, сохраняет данные в Базу данных и отвечает «Готово!».
                    Весь этот путь занимает доли секунды.
                </InfoBlock>

                {/* ====== VISUAL DIAGRAM 2: Request Lifecycle ====== */}
                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4 flex items-center">
                        <DynamicIcon name="ArrowPathIcon" className="w-5 h-5 mr-2 text-teal-custom" />
                        Путь заявки (Жизненный цикл)
                    </h3>
                    <p className="text-text-secondary dark:text-dark-text-secondary mb-6">
                        Каждая заявка проходит определённый путь от создания до закрытия. Вот как это выглядит:
                    </p>

                    <div className="max-w-3xl mx-auto">
                        <div className="flex flex-col md:flex-row items-center md:items-stretch gap-3 md:gap-0">
                            {/* Step 1 */}
                            <div className="flex-1 bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-300 dark:border-blue-700 rounded-xl p-4 text-center">
                                <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-lg font-bold">1</div>
                                <h5 className="font-bold text-blue-800 dark:text-blue-200 text-sm">Создание</h5>
                                <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">Пользователь заполняет форму</p>
                            </div>
                            <div className="hidden md:flex items-center px-1">
                                <DynamicIcon name="ChevronRightIcon" className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="md:hidden flex justify-center">
                                <DynamicIcon name="ChevronDownIcon" className="w-5 h-5 text-gray-400" />
                            </div>
                            {/* Step 2 */}
                            <div className="flex-1 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-300 dark:border-yellow-700 rounded-xl p-4 text-center">
                                <div className="w-10 h-10 bg-yellow-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-lg font-bold">2</div>
                                <h5 className="font-bold text-yellow-800 dark:text-yellow-200 text-sm">Открыта</h5>
                                <p className="text-xs text-yellow-600 dark:text-yellow-300 mt-1">Ожидает реакции специалиста</p>
                            </div>
                            <div className="hidden md:flex items-center px-1">
                                <DynamicIcon name="ChevronRightIcon" className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="md:hidden flex justify-center">
                                <DynamicIcon name="ChevronDownIcon" className="w-5 h-5 text-gray-400" />
                            </div>
                            {/* Step 3 */}
                            <div className="flex-1 bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-300 dark:border-orange-700 rounded-xl p-4 text-center">
                                <div className="w-10 h-10 bg-orange-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-lg font-bold">3</div>
                                <h5 className="font-bold text-orange-800 dark:text-orange-200 text-sm">В работе</h5>
                                <p className="text-xs text-orange-600 dark:text-orange-300 mt-1">Специалист решает проблему</p>
                            </div>
                            <div className="hidden md:flex items-center px-1">
                                <DynamicIcon name="ChevronRightIcon" className="w-5 h-5 text-gray-400" />
                            </div>
                            <div className="md:hidden flex justify-center">
                                <DynamicIcon name="ChevronDownIcon" className="w-5 h-5 text-gray-400" />
                            </div>
                            {/* Step 4 */}
                            <div className="flex-1 bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700 rounded-xl p-4 text-center">
                                <div className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-2 text-lg font-bold">4</div>
                                <h5 className="font-bold text-green-800 dark:text-green-200 text-sm">Закрыта</h5>
                                <p className="text-xs text-green-600 dark:text-green-300 mt-1">Проблема решена ✓</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ====== VISUAL DIAGRAM 3: Backend Module Map ====== */}
                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4 flex items-center">
                        <DynamicIcon name="MapPinIcon" className="w-5 h-5 mr-2 text-teal-custom" />
                        Карта модулей бэкенда
                    </h3>
                    <p className="text-text-secondary dark:text-dark-text-secondary mb-6">
                        Бэкенд состоит из нескольких модулей. Каждый модуль отвечает за свою область. Вот полная карта:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {/* Core Modules */}
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/20 p-4 rounded-xl border border-blue-200 dark:border-blue-800">
                            <div className="flex items-center mb-3">
                                <div className="p-2 bg-blue-500 rounded-lg mr-3"><DynamicIcon name="RequestsIcon" className="w-5 h-5 text-white" /></div>
                                <span className="font-bold text-blue-800 dark:text-blue-200">Заявки</span>
                            </div>
                            <p className="text-xs text-blue-700 dark:text-blue-300">Создание, редактирование, смена статусов, массовые операции, экспорт</p>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/20 p-4 rounded-xl border border-green-200 dark:border-green-800">
                            <div className="flex items-center mb-3">
                                <div className="p-2 bg-green-500 rounded-lg mr-3"><DynamicIcon name="EquipmentIcon" className="w-5 h-5 text-white" /></div>
                                <span className="font-bold text-green-800 dark:text-green-200">Оборудование</span>
                            </div>
                            <p className="text-xs text-green-700 dark:text-green-300">Учёт техники, присвоение ответственных, генерация актов</p>
                        </div>

                        <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/30 dark:to-indigo-800/20 p-4 rounded-xl border border-indigo-200 dark:border-indigo-800">
                            <div className="flex items-center mb-3">
                                <div className="p-2 bg-indigo-500 rounded-lg mr-3"><DynamicIcon name="ConsumablesIcon" className="w-5 h-5 text-white" /></div>
                                <span className="font-bold text-indigo-800 dark:text-indigo-200">Расходники</span>
                            </div>
                            <p className="text-xs text-indigo-700 dark:text-indigo-300">Складские остатки, списание, возврат, привязка к заявкам</p>
                        </div>

                        {/* People */}
                        <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/20 p-4 rounded-xl border border-purple-200 dark:border-purple-800">
                            <div className="flex items-center mb-3">
                                <div className="p-2 bg-purple-500 rounded-lg mr-3"><DynamicIcon name="InitiatorsIcon" className="w-5 h-5 text-white" /></div>
                                <span className="font-bold text-purple-800 dark:text-purple-200">Пользователи</span>
                            </div>
                            <p className="text-xs text-purple-700 dark:text-purple-300">Специалисты, инициаторы, роли, AD-синхронизация</p>
                        </div>

                        {/* Analytics */}
                        <div className="bg-gradient-to-br from-amber-50 to-amber-100 dark:from-amber-900/30 dark:to-amber-800/20 p-4 rounded-xl border border-amber-200 dark:border-amber-800">
                            <div className="flex items-center mb-3">
                                <div className="p-2 bg-amber-500 rounded-lg mr-3"><DynamicIcon name="ReportsIcon" className="w-5 h-5 text-white" /></div>
                                <span className="font-bold text-amber-800 dark:text-amber-200">Аналитика</span>
                            </div>
                            <p className="text-xs text-amber-700 dark:text-amber-300">Дашборд, статистика, графики, сводные отчёты</p>
                        </div>

                        {/* Security */}
                        <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/20 p-4 rounded-xl border border-red-200 dark:border-red-800">
                            <div className="flex items-center mb-3">
                                <div className="p-2 bg-red-500 rounded-lg mr-3"><DynamicIcon name="ShieldCheckIcon" className="w-5 h-5 text-white" /></div>
                                <span className="font-bold text-red-800 dark:text-red-200">Безопасность</span>
                            </div>
                            <p className="text-xs text-red-700 dark:text-red-300">JWT авторизация, роли, HttpOnly cookies, защита маршрутов</p>
                        </div>
                    </div>
                </div>

                {/* ====== SECTION: Security Explained ====== */}
                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4 flex items-center">
                        <DynamicIcon name="ShieldCheckIcon" className="w-5 h-5 mr-2 text-teal-custom" />
                        Как работает безопасность
                    </h3>

                    <div className="bg-white dark:bg-dark-card-bg p-6 rounded-xl border dark:border-dark-border shadow-sm">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            {/* Login */}
                            <div className="text-center flex-1">
                                <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/40 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <DynamicIcon name="UserCircleIcon" className="w-8 h-8 text-blue-600" />
                                </div>
                                <h5 className="font-bold text-sm text-text-main dark:text-dark-text-main">Вход в систему</h5>
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Логин + Пароль</p>
                            </div>

                            <DynamicIcon name="ChevronRightIcon" className="w-6 h-6 text-gray-400 hidden md:block" />
                            <DynamicIcon name="ChevronDownIcon" className="w-6 h-6 text-gray-400 md:hidden" />

                            {/* Token */}
                            <div className="text-center flex-1">
                                <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/40 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <DynamicIcon name="KeyIcon" className="w-8 h-8 text-yellow-600" />
                                </div>
                                <h5 className="font-bold text-sm text-text-main dark:text-dark-text-main">Токен (JWT)</h5>
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Цифровой «пропуск»</p>
                            </div>

                            <DynamicIcon name="ChevronRightIcon" className="w-6 h-6 text-gray-400 hidden md:block" />
                            <DynamicIcon name="ChevronDownIcon" className="w-6 h-6 text-gray-400 md:hidden" />

                            {/* Cookie */}
                            <div className="text-center flex-1">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <DynamicIcon name="LockClosedIcon" className="w-8 h-8 text-green-600" />
                                </div>
                                <h5 className="font-bold text-sm text-text-main dark:text-dark-text-main">HttpOnly Cookie</h5>
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Защищённое хранение</p>
                            </div>

                            <DynamicIcon name="ChevronRightIcon" className="w-6 h-6 text-gray-400 hidden md:block" />
                            <DynamicIcon name="ChevronDownIcon" className="w-6 h-6 text-gray-400 md:hidden" />

                            {/* Access */}
                            <div className="text-center flex-1">
                                <div className="w-16 h-16 bg-teal-100 dark:bg-teal-900/40 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <DynamicIcon name="CheckCircleIcon" className="w-8 h-8 text-teal-600" />
                                </div>
                                <h5 className="font-bold text-sm text-text-main dark:text-dark-text-main">Доступ</h5>
                                <p className="text-xs text-text-secondary dark:text-dark-text-secondary mt-1">Роль определяет права</p>
                            </div>
                        </div>
                    </div>
                </div>

                <InfoBlock type="tip">
                    <strong>Роли в системе:</strong> <strong>Администратор</strong> — полный доступ. <strong>Специалист</strong> — работа с заявками и оборудованием. <strong>Гость</strong> — только просмотр.
                    Роль назначается при создании учётной записи и определяет, какие кнопки и разделы будут видны.
                </InfoBlock>

                {/* ====== SECTION: Tech Stack Summary ====== */}
                <div>
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main mb-4 flex items-center">
                        <DynamicIcon name="CpuChipIcon" className="w-5 h-5 mr-2 text-teal-custom" />
                        Технологический стек
                    </h3>

                    <div className="overflow-x-auto">
                        <table className="w-full text-sm border-collapse">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-slate-800">
                                    <th className="text-left p-3 font-bold text-text-main dark:text-dark-text-main border dark:border-dark-border rounded-tl-lg">Слой</th>
                                    <th className="text-left p-3 font-bold text-text-main dark:text-dark-text-main border dark:border-dark-border">Технология</th>
                                    <th className="text-left p-3 font-bold text-text-main dark:text-dark-text-main border dark:border-dark-border rounded-tr-lg">Для чего</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                    <td className="p-3 border dark:border-dark-border font-medium text-blue-600">Frontend</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">React 18 + TypeScript</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Интерактивный интерфейс</td>
                                </tr>
                                <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                    <td className="p-3 border dark:border-dark-border font-medium text-blue-600">Сборка</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Vite</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Мгновенная сборка и горячая перезагрузка</td>
                                </tr>
                                <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                    <td className="p-3 border dark:border-dark-border font-medium text-emerald-600">Backend</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Node.js + Express</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">REST API сервер</td>
                                </tr>
                                <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                    <td className="p-3 border dark:border-dark-border font-medium text-emerald-600">Реалтайм</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Socket.IO</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Мгновенные уведомления без перезагрузки</td>
                                </tr>
                                <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                    <td className="p-3 border dark:border-dark-border font-medium text-purple-600">База данных</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">PostgreSQL</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Надёжное хранение всех данных</td>
                                </tr>
                                <tr className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                    <td className="p-3 border dark:border-dark-border font-medium text-red-600">Безопасность</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">JWT + HttpOnly Cookies</td>
                                    <td className="p-3 border dark:border-dark-border text-text-secondary dark:text-dark-text-secondary">Защита от подделки и кражи сессий</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <InfoBlock type="warning">
                    <strong>Важно:</strong> Все данные хранятся на вашем сервере. Система не отправляет информацию на внешние серверы.
                    Это гарантирует полный контроль над конфиденциальными данными компании.
                </InfoBlock>
            </div>
        )
    },
];
