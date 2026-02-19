const { z } = require('zod');

const requestSchema = z.object({
    request_theme: z.string().min(3).max(255),
    request_description: z.string().optional(),
    initiator_id: z.string().uuid(),
    specialist_id: z.string().uuid().nullable().optional(),
    category_id: z.string().uuid(),
    priority_id: z.string().uuid(),
    status_id: z.string().uuid(),
    consumables: z.array(z.object({
        consumable_id: z.string().uuid(),
        quantity: z.number().int().positive(),
        unit: z.string().optional()
    })).optional()
});

const equipmentSchema = z.object({
    equipment_name: z.string().min(2).max(255),
    equipment_inv_number: z.string().optional(),
    equipment_serial_number: z.string().min(1),
    type_id: z.string().uuid(),
    status_id: z.string().uuid(),
    location_id: z.string().uuid(),
    responsible_id: z.string().uuid().nullable().optional(),
    created_by_id: z.string().uuid().optional(),
    specialist_id: z.string().uuid().optional() // For logging
});

const consumableSchema = z.object({
    consumable_name: z.string().min(2).max(255),
    consumable_quantity: z.number().int().min(0),
    consumable_unit: z.string().max(20),
    consumable_min_stock: z.number().int().min(0),
    consumable_status: z.string().optional(),
    type_id: z.string().uuid(),
    location_id: z.string().uuid(),
    specialist_id: z.string().uuid().optional() // For logging
});

const validate = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    } catch (err) {
        res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
};

module.exports = {
    requestSchema,
    equipmentSchema,
    consumableSchema,
    validate
};
