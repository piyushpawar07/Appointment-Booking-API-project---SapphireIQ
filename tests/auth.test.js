import { connectTestDB, clearTestDB, closeTestDB } from './helpers/db.js';
import { api, registerUser } from './helpers/factory.js';

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(closeTestDB);

describe('Auth', () => {
    test('registers a new user', async () => {
        const res = await api()
            .post('/api/auth/register')
            .send({ name: 'Alice', email: 'alice@test.com', password: 'password123' });

        expect(res.status).toBe(201);
        expect(res.body.token).toBeDefined();
        expect(res.body.user).toMatchObject({ email: 'alice@test.com', role: 'user' });
    });

    test('rejects registering the same email twice with 409', async () => {
        await registerUser({ email: 'dup@test.com' });
        const res = await api()
            .post('/api/auth/register')
            .send({ name: 'Dup', email: 'dup@test.com', password: 'password123' });

        expect(res.status).toBe(409);
    });

    test('rejects invalid registration data with 400', async () => {
        const res = await api()
            .post('/api/auth/register')
            .send({ name: 'A', email: 'not-an-email', password: '1' });

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Validation failed');
        expect(res.body.errors.map((e) => e.field)).toEqual(
            expect.arrayContaining(['name', 'email', 'password'])
        );
    });

    test('logs in with correct credentials', async () => {
        const user = await registerUser({ email: 'bob@test.com' });
        const res = await api()
            .post('/api/auth/login')
            .send({ email: 'bob@test.com', password: user.password });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeDefined();
        expect(res.headers['set-cookie'][0]).toMatch(/^token=/);
    });

    test('rejects a wrong password with 401', async () => {
        await registerUser({ email: 'carol@test.com' });
        const res = await api()
            .post('/api/auth/login')
            .send({ email: 'carol@test.com', password: 'wrongpassword' });

        expect(res.status).toBe(401);
        expect(res.body.message).toBe('Invalid email or password');
    });

    test('returns the current user for a valid token', async () => {
        const { token } = await registerUser({ email: 'dave@test.com' });
        const res = await api().get('/api/auth/me').set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.user.email).toBe('dave@test.com');
    });

    test('rejects requests without a token with 401', async () => {
        const res = await api().get('/api/auth/me');
        expect(res.status).toBe(401);
    });

    test('rejects an invalid token with 401', async () => {
        const res = await api().get('/api/auth/me').set('Authorization', 'Bearer not.a.token');
        expect(res.status).toBe(401);
    });
});
