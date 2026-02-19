

import * as React from 'react';
import DynamicIcon from '../icons';

const IntegrationsSettings: React.FC = () => {
  return (
    <div className="text-center py-10">
      <DynamicIcon name="CodeBracketIcon" className="w-12 h-12 mx-auto text-gray-300 dark:text-slate-600" />
      <h3 className="mt-2 text-lg font-medium text-text-main dark:text-dark-text-main">Интеграции</h3>
      <p className="mt-1 text-sm text-text-secondary dark:text-dark-text-secondary">
        Раздел для настройки интеграций с внешними системами (например, Telegram, Zabbix) находится в разработке.
      </p>
    </div>
  );
};

export default IntegrationsSettings;