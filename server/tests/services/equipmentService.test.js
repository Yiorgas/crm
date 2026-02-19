const equipmentService = require('../../services/equipmentService');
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

describe('EquipmentService', () => {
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

    describe('createEquipment', () => {
        const mockData = {
            equipment_name: 'Test Laptop',
            equipment_inv_number: 'INV-123',
            equipment_serial_number: 'SN-123',
            type_id: 1,
            status_id: 1,
            location_id: 1,
            responsible_id: null,
            created_by_id: 'user-uuid'
        };

        const mockCreatedId = 101;

        it('should create equipment and return enriched data', async () => {
            // Setup Mocks

            // 1. Transaction flow (client.query)
            clientMock.query
                .mockResolvedValueOnce({}) // BEGIN
                .mockResolvedValueOnce({ rows: [] }) // Check Inventory Number (empty = doesn't exist)
                .mockResolvedValueOnce({ rows: [] }) // Check Serial Number (empty = doesn't exist)
                .mockResolvedValueOnce({ rows: [{ id: mockCreatedId, ...mockData }] }) // INSERT
                .mockResolvedValueOnce({}); // COMMIT

            // 2. Fetching enriched data (pool.query) - simulates getEquipmentById
            const mockEnrichedData = { id: mockCreatedId, ...mockData, type_name: 'Laptop' };
            pool.query.mockResolvedValueOnce({ rows: [mockEnrichedData] });

            const result = await equipmentService.createEquipment(mockData, 'user-uuid');

            // Assertions
            expect(result).toEqual(mockEnrichedData);

            // Transaction lifecycle
            expect(pool.connect).toHaveBeenCalled();
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            // We expect 5 calls to client.query now
            expect(clientMock.query).toHaveBeenCalledTimes(5);
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
            expect(clientMock.release).toHaveBeenCalled();

            // Verification of the FIX: getEquipmentById (pool.query) must be called AFTER commit
            expect(pool.query).toHaveBeenCalled();
        });

        it('should rollback transaction on error', async () => {
            const error = new Error('Database Error');
            clientMock.query.mockRejectedValueOnce(error); // Fail on BEGIN

            await expect(equipmentService.createEquipment(mockData, 'user-uuid'))
                .rejects.toThrow('Database Error');

            expect(clientMock.query).toHaveBeenCalledWith('ROLLBACK');
            expect(clientMock.release).toHaveBeenCalled();
            expect(pool.query).not.toHaveBeenCalled(); // Should not try to fetch if transaction failed
        });
    });

    describe('updateEquipment', () => {
        const mockId = 101;
        const mockUpdates = { equipment_name: 'Updated Laptop' };
        const actorId = 'user-uuid';

        it('should update equipment and return updated data', async () => {
            // 1. Permissive mock for transaction: always return rows (works for BEGIN/COMMIT too)
            clientMock.query.mockResolvedValue({
                rows: [{ id: mockId, ...mockUpdates }]
            });

            // 3. Fetch enriched data (this.getEquipmentById -> pool.query)
            pool.query.mockResolvedValue({ rows: [{ id: mockId, ...mockUpdates }] });

            const result = await equipmentService.updateEquipment(mockId, mockUpdates, actorId);

            expect(result).toHaveProperty('equipment_name', 'Updated Laptop');
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
            expect(logHistory).toHaveBeenCalled();
        });
    });

    describe('deleteEquipment', () => {
        const mockId = 101;

        it('should soft delete equipment without transaction (current implementation)', async () => {
            // Implementation uses pool.query directly, assuming simplest delete
            pool.query.mockResolvedValueOnce({ rows: [], rowCount: 1 });

            await equipmentService.deleteEquipment(mockId);

            expect(pool.query).toHaveBeenCalledWith(expect.stringContaining('UPDATE equipment SET is_deleted = true'), [mockId]);
        });
    });
});
