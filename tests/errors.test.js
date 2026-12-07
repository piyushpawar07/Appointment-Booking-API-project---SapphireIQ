import { api } from './helpers/factory.js';

describe('Error middleware', () => {
    test('unknown routes return 404 JSON', async () => {
        const res = await api().get('/api/does-not-exist');
        expect(res.status).toBe(404);
        expect(res.body.message).toMatch(/Route not found/);
    });

    test('malformed JSON returns 400', async () => {
        const res = await api()
            .post('/api/auth/login')
            .set('Content-Type', 'application/json')
            .send('{"email": ');
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Malformed JSON in request body');
    });
});
