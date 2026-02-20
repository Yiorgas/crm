const XLSX = require('xlsx');
const { pool, query } = require('../config/db');
const logger = require('../config/logger');

/**
 * Supported Excel columns for Requests import (with aliases):
 *
 * | Номер заявки / Номер | Тема | Описание | Инициатор | Отдел | Специалист |
 * | Категория | Приоритет | Статус / Сиаиус | Дата создания | Дата закрытия / Дата выполнения |
 *
 * Headers are normalized: all whitespace types (including non-breaking spaces) are trimmed.
 * Duplicate request numbers are skipped with a clear message.
 */

// ── Helpers ──────────────────────────────────────────────────────────
function parseExcelDate(value) {
    if (!value) return null;
    if (value instanceof Date) return value;
    if (typeof value === 'number') {
        const epoch = new Date(Date.UTC(1899, 11, 30));
        return new Date(epoch.getTime() + value * 86400000);
    }
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
}

function normalise(str) {
    return (str || '').toString().replace(/[\s\u00A0]+/g, ' ').trim().toLowerCase();
}

function stripWs(s) {
    return (s || '').replace(/[\s\u00A0]+/g, ' ').trim();
}

function col(row, ...names) {
    for (const n of names) {
        if (row[n] !== undefined && row[n] !== '') return row[n];
    }
    return '';
}

async function buildLookup(tableName, nameColumn = 'name') {
    const { rows } = await query(`SELECT id, ${nameColumn} FROM ${tableName}`);
    const map = {};
    rows.forEach(r => { map[normalise(r[nameColumn])] = r.id; });
    return map;
}

async function buildInitiatorLookup() {
    const { rows } = await query(
        `SELECT id, initiator_name FROM initiators WHERE is_deleted = false`
    );
    const map = {};
    rows.forEach(r => { map[normalise(r.initiator_name)] = r.id; });
    return map;
}

async function buildSpecialistLookup() {
    const { rows } = await query(
        `SELECT id, specialist_name FROM specialists WHERE is_deleted = false`
    );
    const map = {};
    rows.forEach(r => { map[normalise(r.specialist_name)] = r.id; });
    return map;
}

// ── Main handler ─────────────────────────────────────────────────────
const importRequests = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Файл не загружен' });
    }

    try {
        // 1. Parse workbook
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer', cellDates: true });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
            return res.status(400).json({ error: 'Файл не содержит листов' });
        }
        const rawRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { defval: '' });
        if (rawRows.length === 0) {
            return res.status(400).json({ error: 'Лист пуст — нет данных для импорта' });
        }

        // 1b. Normalize column headers (strip non-breaking spaces etc.)
        const rows = rawRows.map(row => {
            const clean = {};
            for (const key of Object.keys(row)) {
                clean[stripWs(key)] = row[key];
            }
            return clean;
        });

        // 2. Pre-load lookup tables
        const [categoryMap, priorityMap, statusMap, initiatorMap, specialistMap] = await Promise.all([
            buildLookup('request_categories'),
            buildLookup('request_priorities'),
            buildLookup('request_statuses'),
            buildInitiatorLookup(),
            buildSpecialistLookup()
        ]);

        // 3. Process rows
        const imported = [];
        const skipped = [];
        const errors = [];

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                const rowNum = i + 2;

                try {
                    // ── Column mapping ──
                    const requestNumber = col(row, 'Номер заявки', 'Номер', 'request_number').toString().trim();
                    const theme = col(row, 'Тема', 'request_theme').toString().trim();
                    const description = col(row, 'Описание', 'request_description').toString().trim();
                    const initiatorStr = col(row, 'Инициатор', 'initiator').toString().trim();
                    const department = col(row, 'Отдел', 'department').toString().trim();
                    const specialistStr = col(row, 'Специалист', 'specialist').toString().trim();
                    const categoryStr = col(row, 'Категория', 'category').toString().trim();
                    const priorityStr = col(row, 'Приоритет', 'priority').toString().trim();
                    const statusStr = col(row, 'Статус', 'Сиаиус', 'status').toString().trim();
                    const createdAt = parseExcelDate(col(row, 'Дата создания', 'created_at'));
                    const closedAt = parseExcelDate(col(row, 'Дата закрытия', 'Дата выполнения', 'closed_at'));

                    // ── Validation ──
                    if (!theme) {
                        errors.push({ row: rowNum, error: 'Тема заявки обязательна' });
                        continue;
                    }

                    // ── Check for duplicate request number before inserting ──
                    if (requestNumber) {
                        const dup = await client.query(
                            'SELECT id FROM requests WHERE request_number = $1',
                            [requestNumber]
                        );
                        if (dup.rows.length > 0) {
                            skipped.push({ row: rowNum, reason: `Заявка №${requestNumber} уже существует` });
                            continue;
                        }
                    }

                    // ── Resolve category ──
                    const category_id = categoryStr ? categoryMap[normalise(categoryStr)] || null : null;
                    if (categoryStr && !category_id) {
                        errors.push({ row: rowNum, error: `Категория "${categoryStr}" не найдена в справочнике` });
                        continue;
                    }

                    // ── Resolve priority ──
                    const priority_id = priorityStr ? priorityMap[normalise(priorityStr)] || null : null;
                    if (priorityStr && !priority_id) {
                        errors.push({ row: rowNum, error: `Приоритет "${priorityStr}" не найден в справочнике` });
                        continue;
                    }

                    // ── Resolve status ──
                    const status_id = statusStr ? statusMap[normalise(statusStr)] || null : null;
                    if (statusStr && !status_id) {
                        errors.push({ row: rowNum, error: `Статус "${statusStr}" не найден в справочнике` });
                        continue;
                    }

                    // ── Resolve specialist (non-blocking) ──
                    let specialist_id = null;
                    if (specialistStr) {
                        specialist_id = specialistMap[normalise(specialistStr)] || null;
                    }

                    // ── Resolve or create initiator ──
                    let initiator_id = null;
                    if (initiatorStr) {
                        initiator_id = initiatorMap[normalise(initiatorStr)] || null;
                        if (!initiator_id) {
                            const initResult = await client.query(
                                `INSERT INTO initiators (initiator_name, initiator_department)
                                 VALUES ($1, $2) RETURNING id`,
                                [initiatorStr, department || null]
                            );
                            initiator_id = initResult.rows[0].id;
                            initiatorMap[normalise(initiatorStr)] = initiator_id;
                        }
                    }

                    // ── Generate request number if not provided ──
                    let finalNumber = requestNumber;
                    if (!finalNumber) {
                        const year = (createdAt || new Date()).getFullYear();
                        const prefix = `${year}-`;
                        const maxRes = await client.query(
                            `SELECT request_number FROM requests
                             WHERE request_number LIKE $1
                             ORDER BY request_number DESC LIMIT 1`,
                            [`${prefix}%`]
                        );
                        let nextNum = 1;
                        if (maxRes.rows.length > 0) {
                            const lastNum = parseInt(maxRes.rows[0].request_number.replace(prefix, ''), 10);
                            nextNum = (isNaN(lastNum) ? 0 : lastNum) + 1;
                        }
                        finalNumber = `${prefix}${String(nextNum).padStart(3, '0')}`;
                    }

                    // ── Insert with SAVEPOINT (one row failure doesn't kill the batch) ──
                    await client.query(`SAVEPOINT row_${i}`);
                    try {
                        const insertResult = await client.query(
                            `INSERT INTO requests (
                                request_number, request_theme, request_description,
                                initiator_id, specialist_id, category_id, priority_id, status_id,
                                request_created_at, request_closed_at, is_deleted
                            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,false)
                            RETURNING id, request_number`,
                            [
                                finalNumber, theme, description || null,
                                initiator_id, specialist_id, category_id, priority_id, status_id,
                                createdAt || new Date(), closedAt
                            ]
                        );
                        await client.query(`RELEASE SAVEPOINT row_${i}`);
                        imported.push({
                            row: rowNum,
                            id: insertResult.rows[0].id,
                            request_number: insertResult.rows[0].request_number
                        });
                    } catch (insertErr) {
                        await client.query(`ROLLBACK TO SAVEPOINT row_${i}`);
                        if (insertErr.code === '23505') { // unique_violation
                            skipped.push({ row: rowNum, reason: `Заявка №${finalNumber} уже существует (дубликат)` });
                        } else {
                            errors.push({ row: rowNum, error: insertErr.message });
                        }
                    }

                } catch (rowErr) {
                    errors.push({ row: rowNum, error: rowErr.message });
                }
            }

            await client.query('COMMIT');
        } catch (txErr) {
            await client.query('ROLLBACK');
            logger.error('Import transaction failed:', txErr);
            return res.status(400).json({
                error: 'Импорт прерван из-за ошибки',
                imported: 0,
                errors
            });
        } finally {
            client.release();
        }

        logger.info(`Import: ${imported.length} imported, ${skipped.length} skipped, ${errors.length} errors`);
        return res.json({
            success: true,
            imported: imported.length,
            skipped: skipped.length,
            errors: errors.length,
            details: { imported, skipped, errors }
        });

    } catch (err) {
        logger.error('Import failed:', err);
        return res.status(500).json({ error: 'Ошибка при импорте: ' + err.message });
    }
};

module.exports = { importRequests };
