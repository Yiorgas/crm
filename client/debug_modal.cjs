const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'src/components/ResourceFormModal.tsx');
try {
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    console.log('Total lines:', lines.length);
    console.log('Lines 200-220:');
    for (let i = 200; i < 221; i++) {
        if (i < lines.length) {
            console.log(`${i + 1}: ${JSON.stringify(lines[i])}`);
        }
    }
} catch (e) {
    console.error(e);
}
