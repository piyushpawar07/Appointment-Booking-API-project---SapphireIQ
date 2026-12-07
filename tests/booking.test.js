import { connectTestDB, clearTestDB, closeTestDB } from './helpers/db.js';
import { api, registerUser, createProvider, createSlot } from './helpers/factory.js';
import slotModel from '../src/models/slotModel.js';
import bookingModel from '../src/models/bookingModel.js';

beforeAll(connectTestDB);
afterEach(clearTestDB);
afterAll(closeTestDB);

const book = (token, slotId) =>
    api().post('/api/bookings').set('Authorization', `Bearer ${token}`).send({ slotId });

describe('Booking', () => {
    test('books an available slot', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const user = await registerUser();

        const res = await book(user.token, slot._id);

        expect(res.status).toBe(201);
        expect(res.body.booking.slot).toBe(slot._id);
        expect((await slotModel.findById(slot._id)).isBooked).toBe(true);
    });

    test('lists the logged-in user\'s bookings', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const user = await registerUser();
        await book(user.token, slot._id);

        const res = await api().get('/api/bookings').set('Authorization', `Bearer ${user.token}`);

        expect(res.status).toBe(200);
        expect(res.body.bookings).toHaveLength(1);
        expect(res.body.bookings[0].slot._id).toBe(slot._id);
    });

    test('requires slotId', async () => {
        const user = await registerUser();
        const res = await api().post('/api/bookings').set('Authorization', `Bearer ${user.token}`).send({});

        expect(res.status).toBe(400);
        expect(res.body.errors[0].field).toBe('slotId');
    });

    test('rejects a malformed slotId', async () => {
        const user = await registerUser();
        const res = await book(user.token, 'abc123');
        expect(res.status).toBe(400);
    });

    test('returns 404 for a slot that does not exist', async () => {
        const user = await registerUser();
        const res = await book(user.token, '65a1b2c3d4e5f6a7b8c9d0e1');
        expect(res.status).toBe(404);
    });

    test('rejects booking a slot in the past', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        await slotModel.updateOne({ _id: slot._id }, { date: new Date('2020-01-01') });
        const user = await registerUser();

        const res = await book(user.token, slot._id);
        expect(res.status).toBe(400);
    });

    test('does not allow providers to book', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);

        const res = await book(provider.token, slot._id);
        expect(res.status).toBe(403);
    });

    test('requires authentication', async () => {
        const res = await api().post('/api/bookings').send({ slotId: '65a1b2c3d4e5f6a7b8c9d0e1' });
        expect(res.status).toBe(401);
    });
});

describe('Double booking', () => {
    test('a second booking of the same slot returns 409', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const first = await registerUser();
        const second = await registerUser();

        expect((await book(first.token, slot._id)).status).toBe(201);

        const res = await book(second.token, slot._id);
        expect(res.status).toBe(409);
        expect(res.body.message).toBe('Slot is already booked');
    });

    test('concurrent requests: only one succeeds', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const users = await Promise.all(Array.from({ length: 5 }, () => registerUser()));

        const results = await Promise.all(users.map((u) => book(u.token, slot._id)));
        const statuses = results.map((r) => r.status).sort();

        expect(statuses.filter((s) => s === 201)).toHaveLength(1);
        expect(statuses.filter((s) => s === 409)).toHaveLength(4);
        expect(await bookingModel.countDocuments({ slot: slot._id })).toBe(1);
    });

    test('the database rejects a duplicate booking for the same slot', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const user = await registerUser();

        await bookingModel.create({ slot: slot._id, user: user.user.id });

        await expect(
            bookingModel.create({ slot: slot._id, user: user.user.id })
        ).rejects.toMatchObject({ code: 11000 });
    });
});

describe('Cancellation', () => {
    test('cancels own booking and frees the slot', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const user = await registerUser();
        const { body } = await book(user.token, slot._id);

        const res = await api()
            .delete(`/api/bookings/${body.booking._id}`)
            .set('Authorization', `Bearer ${user.token}`);

        expect(res.status).toBe(200);
        expect(await bookingModel.findById(body.booking._id)).toBeNull();
        expect((await slotModel.findById(slot._id)).isBooked).toBe(false);
    });

    test('a cancelled slot can be booked again', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const first = await registerUser();
        const second = await registerUser();
        const { body } = await book(first.token, slot._id);

        await api().delete(`/api/bookings/${body.booking._id}`).set('Authorization', `Bearer ${first.token}`);

        expect((await book(second.token, slot._id)).status).toBe(201);
    });

    test('cannot cancel someone else\'s booking', async () => {
        const provider = await createProvider();
        const slot = await createSlot(provider.token);
        const owner = await registerUser();
        const other = await registerUser();
        const { body } = await book(owner.token, slot._id);

        const res = await api()
            .delete(`/api/bookings/${body.booking._id}`)
            .set('Authorization', `Bearer ${other.token}`);

        expect(res.status).toBe(403);
        expect(await bookingModel.findById(body.booking._id)).not.toBeNull();
        expect((await slotModel.findById(slot._id)).isBooked).toBe(true);
    });

    test('returns 404 for a booking that does not exist', async () => {
        const user = await registerUser();
        const res = await api()
            .delete('/api/bookings/65a1b2c3d4e5f6a7b8c9d0e1')
            .set('Authorization', `Bearer ${user.token}`);
        expect(res.status).toBe(404);
    });

    test('rejects a malformed bookingId', async () => {
        const user = await registerUser();
        const res = await api().delete('/api/bookings/xyz').set('Authorization', `Bearer ${user.token}`);
        expect(res.status).toBe(400);
    });
});
