process.env.JWT_SECRET = process.env.JWT_SECRET || 'fixlog-jest-secret-key';
process.env.CLIENT_URL = 'http://localhost:5173';

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const request = require('supertest');
const createApp = require('../src/app');
const BugEntry = require('../src/models/BugEntry');

let mongoServer;
const app = createApp();

async function connectTestDb() {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await BugEntry.init();
}

async function clearTestDb() {
  const collections = mongoose.connection.collections;
  for (const collection of Object.values(collections)) {
    await collection.deleteMany({});
  }
}

async function closeTestDb() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

async function createTestUser(overrides = {}) {
  const payload = {
    name: overrides.name || 'Ada Lovelace',
    email: overrides.email || 'ada@example.com',
    password: overrides.password || 'password123',
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return {
    token: res.body.token,
    user: res.body.user,
    status: res.status,
  };
}

module.exports = {
  app,
  connectTestDb,
  clearTestDb,
  closeTestDb,
  createTestUser,
};
