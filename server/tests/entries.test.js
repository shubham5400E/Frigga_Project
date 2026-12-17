const mongoose = require('mongoose');
const request = require('supertest');
const {
  app,
  connectTestDb,
  clearTestDb,
  closeTestDb,
  createTestUser,
} = require('./testDb');

beforeAll(async () => {
  await connectTestDb();
});

afterEach(async () => {
  await clearTestDb();
});

afterAll(async () => {
  await closeTestDb();
});

describe('Bug Entries API', () => {
  test('blocks unauthenticated access to protected entry routes', async () => {
    const listRes = await request(app).get('/api/entries');
    const createRes = await request(app).post('/api/entries').send({ title: 'Test' });
    const fakeId = new mongoose.Types.ObjectId().toString();
    const getRes = await request(app).get(`/api/entries/${fakeId}`);

    expect(listRes.status).toBe(401);
    expect(createRes.status).toBe(401);
    expect(getRes.status).toBe(401);
  });

  test('creates, reads, updates, and deletes an entry', async () => {
    const { token } = await createTestUser();

    const createRes = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'CORS blocked POST from Vite dev server',
        errorMessage: 'Access-Control-Allow-Origin header missing',
        rootCause: 'Origin defaulted to port 3000 instead of 5173',
        fix: 'Set CLIENT_URL=http://localhost:5173 in server/.env',
        codeSnippet: 'app.use(cors({ origin: env.clientUrl }));',
        tags: ['Express', 'cors', 'EXPRESS'],
        status: 'fixed',
      });

    expect(createRes.status).toBe(201);
    const created = createRes.body.entry;
    expect(created.title).toBe('CORS blocked POST from Vite dev server');
    expect(created.tags).toEqual(['express', 'cors']);
    expect(created.status).toBe('fixed');
    expect(created.createdAt).toBeTruthy();
    expect(created.updatedAt).toBeTruthy();

    const getRes = await request(app)
      .get(`/api/entries/${created._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.entry._id).toBe(created._id);

    const patchRes = await request(app)
      .patch(`/api/entries/${created._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'CORS blocked POST from Vite' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.entry.title).toBe('CORS blocked POST from Vite');

    const deleteRes = await request(app)
      .delete(`/api/entries/${created._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);

    const afterDelete = await request(app)
      .get(`/api/entries/${created._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(afterDelete.status).toBe(404);
  });

  test('enforces required fields and requires rootCause and fix when status is fixed', async () => {
    const { token } = await createTestUser();

    const missingCore = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: '', errorMessage: '' });

    expect(missingCore.status).toBe(400);
    expect(missingCore.body.error.details).toHaveProperty('title');
    expect(missingCore.body.error.details).toHaveProperty('errorMessage');

    const fixedWithoutFix = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Null pointer in reducer',
        errorMessage: 'Cannot read properties of undefined',
        status: 'fixed',
      });

    expect(fixedWithoutFix.status).toBe(400);
    expect(fixedWithoutFix.body.error.details).toHaveProperty('rootCause');
    expect(fixedWithoutFix.body.error.details).toHaveProperty('fix');

    const openEntry = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Hydration mismatch warning',
        errorMessage: 'Text content did not match',
        status: 'open',
      });
    expect(openEntry.status).toBe(201);

    const patchToFixedWithoutCause = await request(app)
      .patch(`/api/entries/${openEntry.body.entry._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'fixed' });
    expect(patchToFixedWithoutCause.status).toBe(400);
    expect(patchToFixedWithoutCause.body.error.details).toHaveProperty('rootCause');
    expect(patchToFixedWithoutCause.body.error.details).toHaveProperty('fix');
  });

  test('prevents accessing, modifying, or deleting another user entry', async () => {
    const owner = await createTestUser({ email: 'owner@example.com' });
    const other = await createTestUser({ email: 'other@example.com' });

    const created = await request(app)
      .post('/api/entries')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'Private bug note',
        errorMessage: 'ECONNREFUSED 127.0.0.1:27017',
        status: 'open',
      });

    const entryId = created.body.entry._id;

    const otherList = await request(app)
      .get('/api/entries')
      .set('Authorization', `Bearer ${other.token}`);
    expect(otherList.status).toBe(200);
    expect(otherList.body.entries).toHaveLength(0);

    const otherGet = await request(app)
      .get(`/api/entries/${entryId}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(otherGet.status).toBe(403);

    const otherPatch = await request(app)
      .patch(`/api/entries/${entryId}`)
      .set('Authorization', `Bearer ${other.token}`)
      .send({ title: 'Hijacked' });
    expect(otherPatch.status).toBe(403);

    const otherDelete = await request(app)
      .delete(`/api/entries/${entryId}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(otherDelete.status).toBe(403);
  });

  test('supports keyword text search, tag filter, status filter, and pagination', async () => {
    const { token } = await createTestUser();

    const samples = [
      {
        title: 'Mongoose text index not found',
        errorMessage: 'MongoServerError: text index required for $text query',
        rootCause: 'Indexes were not synced on startup',
        fix: 'Await BugEntry.init() during connection setup',
        tags: ['mongodb', 'mongoose'],
        status: 'fixed',
      },
      {
        title: 'JWT expired on idle tab',
        errorMessage: 'TokenExpiredError: jwt expired',
        tags: ['auth', 'jwt'],
        status: 'open',
      },
      {
        title: 'Vite proxy drops auth header',
        errorMessage: '401 Unauthorized on /api/entries',
        rootCause: 'Client called wrong origin without header',
        fix: 'Use VITE_API_URL directly with CORS allowed',
        tags: ['vite', 'auth'],
        status: 'fixed',
      },
    ];

    for (const item of samples) {
      const res = await request(app)
        .post('/api/entries')
        .set('Authorization', `Bearer ${token}`)
        .send(item);
      expect(res.status).toBe(201);
    }

    const searchRes = await request(app)
      .get('/api/entries?q=mongoose')
      .set('Authorization', `Bearer ${token}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.entries).toHaveLength(1);
    expect(searchRes.body.entries[0].title).toBe('Mongoose text index not found');

    const statusRes = await request(app)
      .get('/api/entries?status=open')
      .set('Authorization', `Bearer ${token}`);
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.entries).toHaveLength(1);
    expect(statusRes.body.entries[0].status).toBe('open');

    const tagRes = await request(app)
      .get('/api/entries?tag=auth')
      .set('Authorization', `Bearer ${token}`);
    expect(tagRes.status).toBe(200);
    expect(tagRes.body.entries).toHaveLength(2);
    expect(tagRes.body.availableTags).toEqual(['auth', 'jwt', 'mongodb', 'mongoose', 'vite']);

    const page1 = await request(app)
      .get('/api/entries?page=1&limit=2')
      .set('Authorization', `Bearer ${token}`);
    expect(page1.status).toBe(200);
    expect(page1.body.entries).toHaveLength(2);
    expect(page1.body.pagination).toEqual({
      total: 3,
      page: 1,
      limit: 2,
      totalPages: 2,
    });

    const page2 = await request(app)
      .get('/api/entries?page=2&limit=2')
      .set('Authorization', `Bearer ${token}`);
    expect(page2.status).toBe(200);
    expect(page2.body.entries).toHaveLength(1);
  });

  test('returns 400 for invalid ObjectId and 400 for invalid status filter', async () => {
    const { token } = await createTestUser();

    const badId = await request(app)
      .get('/api/entries/not-an-id')
      .set('Authorization', `Bearer ${token}`);
    expect(badId.status).toBe(400);

    const badStatus = await request(app)
      .get('/api/entries?status=archived')
      .set('Authorization', `Bearer ${token}`);
    expect(badStatus.status).toBe(400);
  });
});
