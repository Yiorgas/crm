const consumablesService = require('../../services/consumablesService');
const { pool } = require('../../config/db');
const { logHistory } = require('../../utils/history');

// Mock dependencies
jest.mock('../../config/db', () => ({
    pool: {
        connect: jest.fn(),
        query: jest.fn()
    }
}));

jest.mock('../../utils/history', () => ({
    logHistory: jest.fn()
}));

describe('ConsumablesService', () => {
    let clientMock;

    beforeEach(() => {
        jest.clearAllMocks();

        // Mock client behavior for transactions
        clientMock = {
            query: jest.fn(),
            release: jest.fn()
        };
        pool.connect.mockResolvedValue(clientMock);
    });

    describe('createConsumable', () => {
        const mockData = {
            consumable_name: 'Test Paper',
            consumable_quantity: 100,
            consumable_unit: 'rims',
            consumable_min_stock: 10,
            consumable_status: 'Available',
            type_id: 1,
            location_id: 1
        };

        const mockCreatedId = 201;

        it('should create consumable successfully', async () => {
            // Mock Mocks
            clientMock.query
                .mockResolvedValueOnce({}) // BEGIN
                .mockResolvedValueOnce({ rows: [] }) // Name exists check (empty)
                .mockResolvedValueOnce({ rows: [{ id: 1 }] }) // Type exists check
                .mockResolvedValueOnce({ rows: [{ id: 1 }] }) // Location exists check
                .mockResolvedValueOnce({ rows: [{ id: mockCreatedId, ...mockData }] }) // INSERT
                .mockResolvedValueOnce({}); // COMMIT

            const result = await consumablesService.createConsumable(mockData, 'user-uuid');

            expect(result).toHaveProperty('id', mockCreatedId);
            expect(result).toHaveProperty('consumable_name', 'Test Paper');
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
            expect(logHistory).toHaveBeenCalled();
            expect(clientMock.release).toHaveBeenCalled();
        });

        it('should fail if name already exists', async () => {
            clientMock.query
                .mockResolvedValueOnce({}) // BEGIN
                .mockResolvedValueOnce({ rows: [{ id: 999 }] }); // Name exists check (found)

            await expect(consumablesService.createConsumable(mockData, 'user-uuid'))
                .rejects.toThrow('Расходник с таким наименованием уже существует');

            expect(clientMock.query).toHaveBeenCalledWith('ROLLBACK');
            expect(clientMock.release).toHaveBeenCalled();
        });
    });

    describe('updateConsumable', () => {
        const mockId = 201;
        const mockUpdates = { consumable_name: 'Updated Paper' };
        const actorId = 'user-uuid';

        it('should update consumable successfully', async () => {
            // Permissive mock needs to handle name uniqueness check (SELECT) vs UPDATE
            clientMock.query.mockImplementation((query) => {
                if (query.includes('SELECT id FROM consumables')) {
                    return Promise.resolve({ rows: [] }); // Name not taken
                }
                // All other queries (BEGIN, UPDATE, COMMIT) success
                return Promise.resolve({
                    rows: [{ id: mockId, ...mockUpdates }]
                });
            });

            const result = await consumablesService.updateConsumable(mockId, mockUpdates, actorId);

            expect(result).toHaveProperty('consumable_name', 'Updated Paper');
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
            expect(logHistory).toHaveBeenCalled();
        });
    });

    describe('deleteConsumable', () => {
        const mockId = 201;

        it('should delete consumable (soft delete)', async () => {
            // deleteConsumable uses pool.query directly
            pool.query.mockResolvedValueOnce({ rowCount: 1 });

            const result = await consumablesService.deleteConsumable(mockId);

            expect(result).toEqual({ success: true });
            expect(pool.query).toHaveBeenCalledWith(
                expect.stringContaining('UPDATE consumables SET is_deleted = true'),
                [mockId]
            );
        });
    });

    describe('bulkStatusUpdate', () => {
        const mockIds = [201, 202];
        const newStatus = 'Low Stock';

        it('should update status for multiple consumables', async () => {
            pool.query.mockResolvedValueOnce({ rowCount: 2 });

            const result = await consumablesService.bulkStatusUpdate(mockIds, newStatus);

            expect(result).toEqual({ success: true, count: 2 });
            expect(pool.query).toHaveBeenCalled();
        });
    });
});
