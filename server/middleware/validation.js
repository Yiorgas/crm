const { z } = require('zod');
const logger = require('../config/logger');

const requestSchema = z.object({
    request_theme: z.string().min(3).max(255),
    request_description: z.string().nullable().optional(),
    initiator_id: z.string().uuid(),
    specialist_id: z.string().uuid().nullable().optional(),
    category_id: z.string().uuid(),
    priority_id: z.string().uuid(),
    status_id: z.string().uuid(),
    request_created_at: z.string().nullable().optional(),
    request_closed_at: z.string().nullable().optional(),
    consumables: z.array(z.object({
        consumable_id: z.string().uuid(),
        quantity: z.number().int().min(0),
        unit: z.string().optional()
    })).optional()
}).passthrough();

const equipmentSchema = z.object({
    equipment_name: z.string().min(2).max(255),
    equipment_inv_number: z.string().optional(),
    equipment_serial_number: z.string().min(1),
    type_id: z.string().uuid(),
    status_id: z.string().uuid(),
    location_id: z.string().uuid(),
    responsible_id: z.string().uuid().nullable().optional(),
    created_by_id: z.string().uuid().optional(),
    specialist_id: z.string().uuid().optional()
});

const consumableSchema = z.object({
    consumable_name: z.string().min(2).max(255),
    consumable_quantity: z.number().int().min(0),
    consumable_unit: z.string().max(20),
    consumable_min_stock: z.number().int().min(0),
    consumable_status: z.string().optional(),
    type_id: z.string().uuid(),
    location_id: z.string().uuid(),
    specialist_id: z.string().uuid().optional()
});

const maintenanceSchema = z.object({
    title: z.string().min(2).max(255),
    description: z.string().optional(),
    equipment_id: z.string().uuid().nullable().optional(),
    specialist_id: z.string().uuid().nullable().optional(),
    status: z.string().optional(),
    priority: z.string().optional(),
    scheduled_date: z.string().optional(),
    completed_date: z.string().nullable().optional()
});

const instructionSchema = z.object({
    instruction_title: z.string().min(2).max(255),
    instruction_content: z.string().optional(),
    category_id: z.string().uuid().nullable().optional(),
    author_id: z.string().uuid().nullable().optional(),
    status_id: z.string().uuid().nullable().optional(),
    instruction_version: z.string().optional(),
    screenshots: z.array(z.string()).optional()
});

const initiatorSchema = z.object({
    initiator_name: z.string().min(2).max(100),
    initiator_email: z.string().email().optional().or(z.literal('')),
    initiator_phone: z.string().max(50).optional(),
    initiator_department: z.string().max(100).optional(),
    initiator_position: z.string().max(100).optional(),
    initiator_city: z.string().max(100).optional(),
    initiator_location: z.string().max(100).optional()
});

const specialistSchema = z.object({
    specialist_name: z.string().min(2).max(100),
    specialist_login: z.string().min(2).max(50),
    specialist_email: z.string().email().optional().or(z.literal('')),
    specialist_phone: z.string().max(50).optional(),
    specialist_position: z.string().max(100).optional(),
    specialist_role: z.enum(['Администратор', 'Специалист', 'Руководитель', 'Гость']).optional(),
    password: z.string().min(4).optional()
});

const validate = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    } catch (err) {
        logger.error('[Validation] Failed for body:', { body: JSON.stringify(req.body) });
        logger.error('[Validation] Errors:', { errors: JSON.stringify(err.errors) });
        res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
};

module.exports = {
    requestSchema,
    equipmentSchema,
    consumableSchema,
    maintenanceSchema,
    instructionSchema,
    initiatorSchema,
    specialistSchema,
    validate
};
