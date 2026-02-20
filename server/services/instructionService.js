const { pool, query } = require('../config/db');

class InstructionService {
    /**
     * Get all instructions with pagination and filtering
     */
    async getAll(params = {}) {
        const {
            page = 1, pageSize = 10, searchTerm, category, status
        } = params;

        const offset = (page - 1) * pageSize;
        const queryParams = [];
        let whereClauses = ['i.is_deleted = false'];

        if (searchTerm) {
            queryParams.push(`%${searchTerm}%`);
            whereClauses.push(`i.instruction_title ILIKE $${queryParams.length}`);
        }
        if (category && category !== 'Все') {
            queryParams.push(category);
            whereClauses.push(`ic.name = $${queryParams.length}`);
        }
        if (status && status !== 'Все') {
            queryParams.push(status);
            whereClauses.push(`ist.name = $${queryParams.length}`);
        }

        const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

        // Count query
        const countResult = await query(`
            SELECT COUNT(*) 
            FROM instructions i
            LEFT JOIN instruction_categories ic ON i.category_id = ic.id
            LEFT JOIN instruction_statuses ist ON i.status_id = ist.id
            ${whereSql}
        `, queryParams);

        const totalCount = parseInt(countResult.rows[0].count);

        // Data query
        const dataParams = [...queryParams, pageSize, offset];
        const rowsResult = await query(`
            SELECT 
                i.*,
                s.specialist_name as author_name,
                ic.name as category_name, ic.color as category_color,
                ist.name as status_name, ist.color as status_color
            FROM instructions i
            LEFT JOIN specialists s ON i.author_id = s.id
            LEFT JOIN instruction_categories ic ON i.category_id = ic.id
            LEFT JOIN instruction_statuses ist ON i.status_id = ist.id
            ${whereSql}
            ORDER BY i.instruction_updated_at DESC
            LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
        `, dataParams);

        return {
            data: rowsResult.rows,
            totalCount
        };
    }

    async getScreenshots(instructionId) {
        const { rows } = await query(
            'SELECT * FROM instruction_screenshots WHERE instruction_id = $1 ORDER BY screenshot_order ASC',
            [instructionId]
        );
        return rows;
    }

    async create(data) {
        const {
            instruction_title, instruction_content, category_id,
            author_id, status_id, instruction_version, screenshots
        } = data;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const result = await client.query(
                `INSERT INTO instructions (
                    instruction_title, instruction_content, category_id, 
                    author_id, status_id, instruction_version
                ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
                [instruction_title, instruction_content, category_id, author_id, status_id, instruction_version]
            );
            const newInstruction = result.rows[0];

            if (screenshots && Array.isArray(screenshots)) {
                for (let i = 0; i < screenshots.length; i++) {
                    await client.query(
                        'INSERT INTO instruction_screenshots (instruction_id, screenshot_url, screenshot_order) VALUES ($1, $2, $3)',
                        [newInstruction.id, screenshots[i], i + 1]
                    );
                }
            }

            await client.query('COMMIT');
            return newInstruction;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    async update(id, data) {
        const {
            instruction_title, instruction_content, category_id,
            author_id, status_id, instruction_version, screenshots
        } = data;

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const result = await client.query(
                `UPDATE instructions SET 
                    instruction_title = $1, instruction_content = $2, category_id = $3, 
                    author_id = $4, status_id = $5, instruction_version = $6,
                    instruction_updated_at = CURRENT_TIMESTAMP
                WHERE id = $7 RETURNING *`,
                [instruction_title, instruction_content, category_id, author_id, status_id, instruction_version, id]
            );

            if (result.rows.length === 0) {
                throw new Error('Instruction not found');
            }

            if (screenshots && Array.isArray(screenshots)) {
                await client.query('DELETE FROM instruction_screenshots WHERE instruction_id = $1', [id]);
                for (let i = 0; i < screenshots.length; i++) {
                    await client.query(
                        'INSERT INTO instruction_screenshots (instruction_id, screenshot_url, screenshot_order) VALUES ($1, $2, $3)',
                        [id, screenshots[i], i + 1]
                    );
                }
            }

            await client.query('COMMIT');
            return result.rows[0];
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    }

    async delete(id) {
        await query('UPDATE instructions SET is_deleted = true WHERE id = $1', [id]);
        return { success: true };
    }
}

module.exports = new InstructionService();
