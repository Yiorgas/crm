
import { NavItemType } from '../types';

export const navItems: NavItemType[] = [
    { name: 'Главная', path: '/', icon: 'HomeIcon'},
    { name: 'Заявки', path: '/requests', icon: 'RequestsIcon'},
    { name: 'Оборудование', path: '/equipment', icon: 'EquipmentIcon'},
    { name: 'Расходники', path: '/consumables', icon: 'ConsumablesIcon'},
    { name: 'Техработы', path: '/maintenance', icon: 'WrenchScrewdriverIcon'},
    { name: 'Карта сети', path: '/network-map', icon: 'GlobeAltIcon'},
    { name: 'Инициаторы', path: '/initiators', icon: 'InitiatorsIcon'},
    { name: 'Инструкции', path: '/instructions', icon: 'BookOpenIcon'},
    { name: 'Отчеты', path: '/reports', icon: 'ReportsIcon'}, 
    { name: 'Настройки', path: '/settings', icon: 'SettingsIcon'},
    { name: 'Бэкенд', path: '/backend', icon: 'ServerStackIcon'},
];

export const accountLinks: NavItemType[] = [
    { name: 'Профиль', path: '/profile', icon: 'ProfileIcon'},
];

// Defines configuration for page titles and breadcrumbs
export const pathMap: {[key: string]: {title: string, parent: string}} = {
    '/': { title: 'Главная', parent: 'Главная' },
    '/requests': { title: 'Заявки', parent: 'Главная' },
    '/maintenance': { title: 'Техработы', parent: 'Главная' },
    '/equipment': { title: 'Оборудование', parent: 'Главная' },
    '/consumables': { title: 'Расходники', parent: 'Главная' },
    '/network-map': { title: 'Карта локальной сети', parent: 'Главная' },
    '/reports': { title: 'Отчеты', parent: 'Главная' },
    '/initiators': { title: 'Инициаторы', parent: 'Главная' },
    '/instructions': { title: 'Инструкции', parent: 'Главная' },
    '/settings': { title: 'Настройки', parent: 'Главная' },
    '/backend': { title: 'Бэкенд', parent: 'Разработка' },
    '/profile': { title: 'Профиль', parent: 'УЧЕТНАЯ ЗАПИСЬ' },
};
