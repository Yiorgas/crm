
import * as React from 'react';
import DynamicIcon, { IconName } from '../components/icons';

type StageId = 'ui' | 'context' | 'api' | 'db' | 'storage';

interface StageConfig {
    id: StageId;
    title: string;
    icon: IconName;
    description: string;
    color: string;
}

const stages: StageConfig[] = [
    { id: 'ui', title: 'UI Components', icon: 'TableCellsIcon', description: 'Страницы и компоненты (React). Рендеринг данных, обработка кликов.', color: 'text-blue-500 border-blue-500 bg-blue-50 dark:bg-blue-900/20' },
    { id: 'context', title: 'Global State', icon: 'CogIcon', description: 'React Context (Auth, Toast). Управление состоянием приложения.', color: 'text-purple-500 border-purple-500 bg-purple-50 dark:bg-purple-900/20' },
    { id: 'api', title: 'API Services', icon: 'ServerStackIcon', description: 'Модули api/*.ts. Абстракция сетевых запросов, задержка (Latency).', color: 'text-green-500 border-green-500 bg-green-50 dark:bg-green-900/20' },
    { id: 'db', title: 'In-Memory DB', icon: 'DatabaseIcon', description: 'client.ts. Объект "db" в оперативной памяти. Фильтрация и CRUD.', color: 'text-orange-500 border-orange-500 bg-orange-50 dark:bg-orange-900/20' },
    { id: 'storage', title: 'LocalStorage', icon: 'ArchiveBoxIcon', description: 'Браузерное хранилище. Персистентность данных между перезагрузками.', color: 'text-gray-500 border-gray-500 bg-gray-50 dark:bg-gray-800' },
];

const Connector: React.FC<{ active: boolean; reverse?: boolean }> = ({ active, reverse }) => (
    <div className={`flex-1 h-12 flex items-center justify-center transition-all duration-300 relative`}>
        <div className="h-1 w-full bg-gray-200 dark:bg-gray-700 rounded relative overflow-hidden">
            {active && (
                <div 
                    className={`absolute inset-y-0 w-1/2 bg-teal-custom opacity-75 shadow-[0_0_10px_rgba(20,184,166,0.8)]
                    ${reverse ? 'animate-flow-reverse' : 'animate-flow'}`}
                ></div>
            )}
        </div>
        <div className={`absolute text-gray-400 dark:text-gray-600 ${reverse ? 'rotate-180' : ''}`}>
            <DynamicIcon name="ChevronDownIcon" className={`w-6 h-6 transform -rotate-90 ${active ? 'text-teal-custom scale-125' : ''} transition-all`} />
        </div>
    </div>
);

const VisualArchitecturePage: React.FC = () => {
    const [activeStage, setActiveStage] = React.useState<StageId | null>(null);
    const [isSimulating, setIsSimulating] = React.useState(false);
    const [log, setLog] = React.useState<string[]>([]);
    const [direction, setDirection] = React.useState<'down' | 'up'>('down');
    
    // Safety ref to track mounting status
    const isMounted = React.useRef(true);

    React.useEffect(() => {
        isMounted.current = true;
        return () => {
            isMounted.current = false;
        };
    }, []);

    const addLog = (message: string) => {
        if (isMounted.current) {
            setLog(prev => [message, ...prev].slice(0, 5));
        }
    };

    const runSimulation = async (type: 'read' | 'write') => {
        if (isSimulating) return;
        setIsSimulating(true);
        setLog([]);
        
        const sequence: StageId[] = ['ui', 'context', 'api', 'db', 'storage'];
        const delay = 600;

        addLog(type === 'read' ? '🚀 Начало: Запрос данных (GET)' : '🚀 Начало: Сохранение данных (POST)');

        // Downstream
        if (isMounted.current) setDirection('down');
        
        for (const stage of sequence) {
            if (!isMounted.current) return;
            setActiveStage(stage);
            let msg = '';
            switch(stage) {
                case 'ui': msg = 'Компонент инициирует запрос...'; break;
                case 'context': msg = 'Проверка авторизации в Context...'; break;
                case 'api': msg = 'Вызов асинхронной функции API...'; break;
                case 'db': msg = 'Поиск/Обновление в объекте DB...'; break;
                case 'storage': msg = type === 'write' ? 'Сериализация и запись в LocalStorage' : 'Синхронизация (если нужно)'; break;
            }
            addLog(msg);
            await new Promise(r => setTimeout(r, delay));
        }

        // Upstream (Response)
        if (isMounted.current) setDirection('up');
        addLog('✅ Данные обработаны, возврат ответа...');
        const reverseSequence = [...sequence].reverse();
        
        for (const stage of reverseSequence) {
            if (!isMounted.current) return;
            if (stage === 'storage') continue; // Skip storage on way back usually
            setActiveStage(stage);
            let msg = '';
            switch(stage) {
                case 'db': msg = 'Возврат результата из DB...'; break;
                case 'api': msg = 'API разрешает Promise (Latency)...'; break;
                case 'context': msg = 'Обновление глобального стейта...'; break;
                case 'ui': msg = 'Ререндер UI с новыми данными.'; break;
            }
            addLog(msg);
            await new Promise(r => setTimeout(r, delay));
        }

        if (isMounted.current) {
            setActiveStage(null);
            setIsSimulating(false);
            addLog('🏁 Операция завершена успешно.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Интерактивная схема архитектуры</h2>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
                    Наглядная симуляция того, как данные путешествуют внутри приложения.
                </p>
                
                <div className="mt-6 flex flex-wrap gap-4">
                    <button 
                        onClick={() => runSimulation('read')} 
                        disabled={isSimulating}
                        className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm font-medium"
                    >
                        <DynamicIcon name="EyeIcon" className="w-5 h-5 mr-2" />
                        Симуляция Чтения (GET)
                    </button>
                    <button 
                        onClick={() => runSimulation('write')} 
                        disabled={isSimulating}
                        className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors shadow-sm font-medium"
                    >
                        <DynamicIcon name="PencilIcon" className="w-5 h-5 mr-2" />
                        Симуляция Записи (POST)
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Visualization Column */}
                <div className="lg:col-span-2 space-y-2">
                    <style>{`
                        @keyframes flow {
                            0% { left: -50%; }
                            100% { left: 100%; }
                        }
                        @keyframes flow-reverse {
                            0% { left: 100%; }
                            100% { left: -50%; }
                        }
                        .animate-flow { animation: flow 1s linear infinite; }
                        .animate-flow-reverse { animation: flow-reverse 1s linear infinite; }
                    `}</style>
                    
                    <div className="flex flex-col items-center">
                        {stages.map((stage, index) => {
                            const isActive = activeStage === stage.id;
                            // Connector is shown before the item, except for the first one
                            return (
                                <React.Fragment key={stage.id}>
                                    {index > 0 && (
                                        <Connector 
                                            active={isSimulating && (activeStage === stage.id || activeStage === stages[index-1].id)} 
                                            reverse={direction === 'up'}
                                        />
                                    )}
                                    <div 
                                        className={`relative w-full md:w-3/4 p-4 rounded-xl border-2 transition-all duration-500 ease-in-out transform
                                            ${isActive 
                                                ? `scale-105 shadow-lg bg-white dark:bg-dark-card-bg ${stage.color.replace('text-', 'border-').split(' ')[1]} ring-2 ring-offset-2 ring-teal-custom dark:ring-offset-gray-900` 
                                                : 'border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card-bg hover:border-gray-300 dark:hover:border-gray-600'
                                            }
                                        `}
                                    >
                                        <div className="flex items-center">
                                            <div className={`p-3 rounded-full mr-4 transition-colors duration-300 ${isActive ? 'bg-teal-custom text-white' : stage.color}`}>
                                                <DynamicIcon name={stage.icon} className="w-6 h-6" />
                                            </div>
                                            <div>
                                                <h3 className={`font-bold text-lg transition-colors ${isActive ? 'text-teal-custom' : 'text-text-main dark:text-dark-text-main'}`}>
                                                    {stage.title}
                                                </h3>
                                                <p className="text-sm text-text-secondary dark:text-dark-text-secondary">
                                                    {stage.description}
                                                </p>
                                            </div>
                                            {isActive && (
                                                <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                                    <span className="relative flex h-3 w-3">
                                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                                                      <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-500"></span>
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </React.Fragment>
                            );
                        })}
                    </div>
                </div>

                {/* Log Column */}
                <div className="lg:col-span-1">
                    <div className="bg-gray-900 text-green-400 p-4 rounded-lg shadow-inner font-mono text-xs h-full min-h-[300px] border border-gray-700 flex flex-col">
                        <div className="flex items-center justify-between border-b border-gray-700 pb-2 mb-2">
                            <span className="font-bold text-gray-100">System Log</span>
                            {isSimulating && <span className="animate-pulse">● Processing...</span>}
                        </div>
                        <div className="flex-grow space-y-2 overflow-y-auto">
                            {log.map((entry, i) => (
                                <div key={i} className="opacity-0 animate-fade-in-right" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}>
                                    <span className="text-gray-500 mr-2">[{new Date().toLocaleTimeString().split(' ')[0]}]</span>
                                    {entry}
                                </div>
                            ))}
                            {log.length === 0 && <span className="text-gray-600 italic">Ожидание запуска симуляции...</span>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VisualArchitecturePage;
