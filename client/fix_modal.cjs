const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/ResourceFormModal.tsx');
const content = fs.readFileSync(filePath, 'utf8');
const lines = content.split(/\r?\n/);

// Fix tabLabels (Lines 206-213, 1-indexed -> 205-212 0-indexed)
const newTabLabels = [
    "    const tabLabels: Record<string, string> = {",
    "        details: 'Детали',",
    "        files: 'Файлы',",
    "        history: 'История',",
    "        equipment: 'Оборудование',",
    "        requests: 'Заявки',",
    "        consumables: selectedConsumables.length > 0 ? `Расходники (${selectedConsumables.length})` : 'Расходники',",
    "        screenshots: 'Скриншоты',",
    "    };"
];

// Block 2: Consumables Section (Lines 256-301, 1-indexed -> 255-300 0-indexed)
// We replace with a comment.
// 300 - 255 + 1 = 46 lines.

// Apply Block 2 first (higher index)
lines.splice(255, 300 - 255 + 1, "                                    {/* Consumables Section Moved to Tab */}");

// Apply Block 1 (lower index)
lines.splice(205, 212 - 205 + 1, ...newTabLabels);

const newContent = lines.join('\n');
fs.writeFileSync(filePath, newContent, 'utf8');
console.log('Fixed ResourceFormModal.tsx');
