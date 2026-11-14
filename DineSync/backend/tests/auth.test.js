const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');
const User = require('../src/models/User');

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe('Authentication & Authorization Suite', () => {
  it('should register a new customer successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'John Doe',
        email: 'john@example.com',
        password: 'Password123',
        role: 'customer'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('john@example.com');
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.token).toBeDefined();
  });

  it('should register a restaurant owner successfully', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Chef Mario',
        email: 'mario@example.com',
        password: 'Password123',
        role: 'owner'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.role).toBe('owner');
  });

  it('should reject registering with an admin role through public endpoint', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Hacker Admin',
        email: 'hacker@example.com',
        password: 'Password123',
        role: 'admin'
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject duplicate email registration', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'First User',
        email: 'duplicate@example.com',
        password: 'Password123',
        role: 'customer'
      });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Second User',
        email: 'duplicate@example.com',
        password: 'Password123',
        role: 'customer'
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('should login with valid credentials and return JWT token', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Login',
        email: 'login@example.com',
        password: 'ValidPassword123',
        role: 'customer'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login@example.com',
        password: 'ValidPassword123'
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('login@example.com');
  });

  it('should reject login with wrong password', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test Login',
        email: 'login2@example.com',
        password: 'ValidPassword123',
        role: 'customer'
      });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'login2@example.com',
        password: 'WrongPassword'
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should protect /api/auth/me when unauthenticated', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('should allow access to /api/auth/me with valid Bearer token', async () => {
    const regRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Auth User',
        email: 'authme@example.com',
        password: 'Password123',
        role: 'customer'
      });

    const token = regRes.body.data.token;

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe('authme@example.com');
  });
});
