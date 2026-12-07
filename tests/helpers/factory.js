import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../../src/app.js';
import userModel from '../../src/models/userModel.js';

export const api = () => request(app);

export const tomorrow = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().slice(0, 10);
};

export const registerUser = async (overrides = {}) => {
    const body = {
        name: 'Test User',
        email: `user${Date.now()}${Math.floor(Math.random() * 1e6)}@test.com`,
        password: 'password123',
        ...overrides,
    };
    const res = await api().post('/api/auth/register').send(body);
    return { ...res.body, password: body.password };
};

export const createProvider = async () => {
    const email = `provider${Date.now()}${Math.floor(Math.random() * 1e6)}@test.com`;
    await userModel.create({
        name: 'Test Provider',
        email,
        password: await bcrypt.hash('password123', 10),
        role: 'provider',
    });
    const res = await api().post('/api/auth/login').send({ email, password: 'password123' });
    return res.body;
};

export const createSlot = async (providerToken, overrides = {}) => {
    const res = await api()
        .post('/api/slots')
        .set('Authorization', `Bearer ${providerToken}`)
        .send({ date: tomorrow(), startTime: '10:00', endTime: '11:00', ...overrides });
    return res.body.slot;
};
