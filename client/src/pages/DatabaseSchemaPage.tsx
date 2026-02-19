
import * as React from 'react';
import DynamicIcon from '../components/icons';
import { dbSchema } from '../data/dbSchema';
import TableCard from '../components/schema/TableCard';

const DatabaseSchemaPage: React.FC = () => {
    return (
        <div className="space-y-6">
            <div className="bg-card-bg dark:bg-dark-card-bg p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold text-text-main dark:text-dark-text-main">Схема базы данных (PostgreSQL)</h2>
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary mt-1">
                    Визуальное представление таблиц, полей и связей, спроектированных для бэкенда приложения.
                    Отражает структуру данных для генерации SQL-миграций.
                </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
                {dbSchema.map(table => <TableCard key={table.name} table={table} />)}
            </div>

            <div className="bg-white dark:bg-dark-card-bg p-6 rounded-lg shadow-md border border-gray-100 dark:border-dark-border">
                <div className="flex items-center mb-4">
                    <DynamicIcon name="RequestsIcon" className="w-7 h-7 text-teal-custom mr-3" />
                    <h3 className="text-xl font-semibold text-text-main dark:text-dark-text-main">Связи и Нормализация</h3>
                </div>
                <div className="text-text-secondary dark:text-dark-text-secondary text-sm leading-relaxed">
                    <p>
                        База данных спроектирована в соответствии с принципами нормализации (3NF).
                        Используются суррогатные ключи (UUID) для обеспечения уникальности и простоты миграции данных.
                        Справочники (Статусы, Категории, Приоритеты) вынесены в отдельные таблицы, но на схеме выше для краткости объединены в сущность 'directories'.
                    </p>
                </div>
            </div>

        </div>
    );
};

export default DatabaseSchemaPage;
