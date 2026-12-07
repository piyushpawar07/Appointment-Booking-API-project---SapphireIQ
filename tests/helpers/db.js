import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import bookingModel from '../../src/models/bookingModel.js';

let mongo;

export const connectTestDB = async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
    await bookingModel.syncIndexes();
};

export const clearTestDB = async () => {
    const collections = Object.values(mongoose.connection.collections);
    await Promise.all(collections.map((collection) => collection.deleteMany({})));
};

export const closeTestDB = async () => {
    await mongoose.disconnect();
    if (mongo) await mongo.stop();
};
