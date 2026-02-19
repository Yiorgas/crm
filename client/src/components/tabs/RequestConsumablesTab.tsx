import * as React from 'react';
import DynamicIcon from '../icons';
import { ConsumableItem, ConsumableStatus } from '../../types';

interface RequestConsumablesTabProps {
    isViewMode: boolean;
    consumablesConfig: {
        available: ConsumableItem[];
        initial: { consumable_id: string; quantity: number }[];
    };
    selectedConsumables: { consumable_id: string; quantity: number }[];
    consumableToAdd: string;
    onConsumableToAddChange: (value: string) => void;
    onAddConsumable: () => void;
    onRemoveConsumable: (id: string) => void;
    onQuantityChange: (id: string, value: string) => void;
}

const RequestConsumablesTab: React.FC<RequestConsumablesTabProps> = ({
    isViewMode,
    consumablesConfig,
    selectedConsumables,
    consumableToAdd,
    onConsumableToAddChange,
    onAddConsumable,
    onRemoveConsumable,
    onQuantityChange
}) => {
    return (
        <div className="space-y-3 pt-3">
            <h4 className="text-sm font-semibold text-text-main dark:text-dark-text-main">Управление расходниками</h4>
            {!isViewMode && (
                <div className="flex items-center gap-2">
                    <select
                        value={consumableToAdd}
                        onChange={e => onConsumableToAddChange(e.target.value)}
                        className="w-full mt-1 px-3 py-1.5 border border-gray-300 dark:border-dark-border rounded-md bg-white dark:bg-dark-hover-bg text-text-main dark:text-dark-text-main"
                    >
                        <option value="">Выберите расходник...</option>
                        {consumablesConfig.available
                            .filter(c => c.consumable_quantity > 0 && c.consumable_status !== ConsumableStatus.Archived)
                            .filter(c => !selectedConsumables.some(sc => sc.consumable_id === c.id))
                            .map(c => <option key={c.id} value={c.id}>{c.consumable_name} ({c.consumable_quantity} {c.consumable_unit})</option>)
                        }
                    </select>
                    <button
                        type="button"
                        onClick={onAddConsumable}
                        disabled={!consumableToAdd}
                        className="px-3 py-1.5 text-sm text-white bg-teal-custom rounded-md disabled:opacity-50"
                    >
                        Добавить
                    </button>
                </div>
            )}

            {selectedConsumables.length > 0 ? (
                <div className="space-y-2">
                    {selectedConsumables.map(sc => {
                        const info = consumablesConfig.available.find(c => c.id === sc.consumable_id);
                        return (
                            <div key={sc.consumable_id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-dark-hover-bg rounded-md text-text-main dark:text-dark-text-main border border-gray-200 dark:border-dark-border">
                                <span>{info?.consumable_name || 'Неизвестный'}</span>
                                <div className="flex items-center">
                                    {isViewMode ? (
                                        <span className="font-semibold">{sc.quantity} {info?.consumable_unit}</span>
                                    ) : (
                                        <>
                                            <input
                                                type="number"
                                                min="1"
                                                value={sc.quantity}
                                                onChange={e => onQuantityChange(sc.consumable_id, e.target.value)}
                                                className="w-20 px-2 py-0.5 border dark:border-dark-border bg-white dark:bg-dark-content-bg rounded-md text-text-main dark:text-dark-text-main"
                                            />
                                            <span className="text-xs ml-2 text-text-secondary">{info?.consumable_unit}</span>
                                            <button
                                                type="button"
                                                onClick={() => onRemoveConsumable(sc.consumable_id)}
                                                className="p-1 text-red-500 ml-2"
                                            >
                                                <DynamicIcon name="TrashIcon" className="w-4 h-4" />
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <p className="text-sm text-text-secondary dark:text-dark-text-secondary italic">Расходники не добавлены.</p>
            )}
        </div>
    );
};

export default RequestConsumablesTab;
