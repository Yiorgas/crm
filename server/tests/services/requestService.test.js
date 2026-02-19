const requestService = require('../../services/requestService');
const { pool } = require('../../config/db');
const { logHistory } = require('../../utils/history');
const { emitEvent } = require('../../utils/socket');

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

jest.mock('../../utils/socket', () => ({
    emitEvent: jest.fn()
}));

describe('RequestService', () => {
    let clientMock;

    beforeEach(() => {
        jest.clearAllMocks();

        // Mock client behavior
        clientMock = {
            query: jest.fn(),
            release: jest.fn()
        };
        pool.connect.mockResolvedValue(clientMock);
    });

    describe('createRequest', () => {
        const mockRequestData = {
            request_category_id: 1,
            request_priority_id: 2,
            request_initiator_id: 3,
            request_description: 'Test Description',
            request_location_id: 4,
            request_due_date: '2023-12-31',
            request_attachments: []
        };

        const mockUser = { id: 100, name: 'Test User' };

        it('should create a request successfully', async () => {
            // Mock transaction flow
            clientMock.query
                // 1. BEGIN
                .mockResolvedValueOnce({})
                // 2. SELECT count(*)
                .mockResolvedValueOnce({ rows: [{ count: '100' }] })
                // 3. INSERT requests
                .mockResolvedValueOnce({
                    rows: [{ id: 123, request_status_id: 1, ...mockRequestData }]
                })
                // 4. COMMIT
                .mockResolvedValueOnce({});

            const result = await requestService.createRequest(mockRequestData, mockUser);

            expect(result).toHaveProperty('id', 123);
            expect(pool.connect).toHaveBeenCalled();
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
            expect(clientMock.release).toHaveBeenCalled();
            expect(logHistory).toHaveBeenCalled();
            expect(emitEvent).toHaveBeenCalledWith('request_created', expect.any(Object));
        });

        it('should rollback transaction on error', async () => {
            const error = new Error('Database Error');
            clientMock.query.mockRejectedValueOnce(error); // Fail on BEGIN

            await expect(requestService.createRequest(mockRequestData, mockUser))
                .rejects.toThrow('Database Error');

            expect(clientMock.query).toHaveBeenCalledWith('ROLLBACK');
            expect(clientMock.release).toHaveBeenCalled();
        });
    });

    describe('updateRequest', () => {
        const mockId = 123;
        const mockUpdates = { request_description: 'Updated' };
        const mockUser = { id: 100, role: 'Администратор' };

        it('should update a request successfully', async () => {
            // 1. BEGIN
            clientMock.query.mockResolvedValueOnce({});
            // 2. UPDATE requests
            clientMock.query.mockResolvedValueOnce({ rows: [{ id: mockId, ...mockUpdates }] });
            // 3. COMMIT
            clientMock.query.mockResolvedValueOnce({});

            const result = await requestService.updateRequest(mockId, mockUpdates, mockUser);

            expect(result).toHaveProperty('request_description', 'Updated');
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
        });

        it('should fail if request not found', async () => {
            clientMock.query.mockResolvedValueOnce({}); // BEGIN
            clientMock.query.mockResolvedValueOnce({ rows: [] }); // UPDATE returns 0 rows

            await expect(requestService.updateRequest(mockId, mockUpdates, mockUser))
                .rejects.toThrow('Request not found');

            expect(clientMock.query).toHaveBeenCalledWith('ROLLBACK');
        });
    });

    describe('deleteRequest', () => {
        const mockId = 123;
        const mockUser = { id: 100, role: 'Администратор' };

        it('should delete (soft delete) a request', async () => {
            // 1. BEGIN
            clientMock.query.mockResolvedValueOnce({});
            // 2. SELECT request_consumables (return empty)
            clientMock.query.mockResolvedValueOnce({ rows: [] });
            // 3. UPDATE requests (set is_deleted)
            clientMock.query.mockResolvedValueOnce({ rows: [{ id: mockId, is_deleted: true }] });
            // 4. COMMIT
            clientMock.query.mockResolvedValueOnce({});

            const result = await requestService.deleteRequest(mockId, mockUser);

            expect(result).toEqual({ success: true });
            expect(clientMock.query).toHaveBeenCalledWith('BEGIN');
            expect(clientMock.query).toHaveBeenCalledWith('COMMIT');
        });
    });
});
