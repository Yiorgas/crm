const requestsController = require('../../controllers/requestsController');
const requestService = require('../../services/requestService');
const { query } = require('../../config/db');

// Mock dependencies
jest.mock('../../services/requestService');
jest.mock('../../config/db', () => ({
    query: jest.fn()
}));

// Helper to create mock Req and Res
const mockRequest = (body = {}, params = {}, query = {}) => ({
    body, params, query
});

const mockResponse = () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    return res;
};

describe('RequestsController', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('createRequest', () => {
        it('should create a request and return 201', async () => {
            const req = mockRequest({ theme: 'Test' });
            const res = mockResponse();
            const mockCreated = { id: 1, theme: 'Test' };

            requestService.createRequest.mockResolvedValue(mockCreated);

            await requestsController.createRequest(req, res);

            expect(requestService.createRequest).toHaveBeenCalledWith(req.body);
            expect(res.status).toHaveBeenCalledWith(201);
            expect(res.json).toHaveBeenCalledWith(mockCreated);
        });

        it('should handle errors', async () => {
            const req = mockRequest();
            const res = mockResponse();
            requestService.createRequest.mockRejectedValue(new Error('Service Error'));

            await requestsController.createRequest(req, res);

            expect(res.status).toHaveBeenCalledWith(500);
            expect(res.json).toHaveBeenCalledWith({ error: 'Service Error' });
        });
    });

    describe('updateRequest', () => {
        it('should update request and return 200', async () => {
            const req = mockRequest({ theme: 'Updated' }, { id: '1' });
            const res = mockResponse();
            const mockUpdated = { id: 1, theme: 'Updated' };

            requestService.updateRequest.mockResolvedValue(mockUpdated);

            await requestsController.updateRequest(req, res);

            expect(requestService.updateRequest).toHaveBeenCalledWith('1', req.body);
            expect(res.json).toHaveBeenCalledWith(mockUpdated);
        });

        it('should return 404 if request not found', async () => {
            const req = mockRequest({}, { id: '1' });
            const res = mockResponse();
            requestService.updateRequest.mockRejectedValue(new Error('Request not found'));

            await requestsController.updateRequest(req, res);

            expect(res.status).toHaveBeenCalledWith(404);
            expect(res.json).toHaveBeenCalledWith({ error: 'Request not found' });
        });
    });

    describe('deleteRequest', () => {
        it('should delete request and return 200', async () => {
            const req = mockRequest({}, { id: '1' });
            const res = mockResponse();

            requestService.deleteRequest.mockResolvedValue({ success: true });

            await requestsController.deleteRequest(req, res);

            expect(requestService.deleteRequest).toHaveBeenCalledWith('1');
            expect(res.json).toHaveBeenCalledWith({ success: true });
        });
    });

    describe('getRequests', () => {
        it('should return paginated requests', async () => {
            const req = mockRequest({}, {}, { page: 1, pageSize: 10 });
            const res = mockResponse();

            // Mock COUNT query
            query.mockResolvedValueOnce({ rows: [{ count: '2' }] });
            // Mock DATA query
            query.mockResolvedValueOnce({ rows: [{ id: 1 }, { id: 2 }] });

            await requestsController.getRequests(req, res);

            expect(query).toHaveBeenCalledTimes(2);
            expect(res.json).toHaveBeenCalledWith({
                data: [{ id: 1 }, { id: 2 }],
                totalCount: 2
            });
        });

        it('should filter by status', async () => {
            const req = mockRequest({}, {}, { status: 'New' });
            const res = mockResponse();

            query.mockResolvedValueOnce({ rows: [{ count: '1' }] });
            query.mockResolvedValueOnce({ rows: [{ id: 1 }] });

            await requestsController.getRequests(req, res);

            // Verify WHERE clause generation by inspecting the SQL passed to query
            const firstCallArgs = query.mock.calls[0];
            expect(firstCallArgs[0]).toContain('rs.name = $1');
            expect(firstCallArgs[1]).toContain('New');
        });
    });
});
