const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');
const Restaurant = require('../src/models/Restaurant');
const User = require('../src/models/User');
const { APPROVAL_STATUS, ROLES } = require('../src/config/constants');

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe('Role & Ownership Protection Suite', () => {
  let customerToken, owner1Token, owner2Token, adminToken;
  let owner1User, owner2User, adminUser;
  let restaurant1;

  beforeEach(async () => {
    // 1. Create Customer
    const custRes = await request(app).post('/api/auth/register').send({
      name: 'Customer Alice',
      email: 'alice@example.com',
      password: 'Password123',
      role: 'customer'
    });
    customerToken = custRes.body.data.token;

    // 2. Create Owner 1
    const o1Res = await request(app).post('/api/auth/register').send({
      name: 'Owner Bob',
      email: 'bob@example.com',
      password: 'Password123',
      role: 'owner'
    });
    owner1Token = o1Res.body.data.token;
    owner1User = o1Res.body.data.user;

    // 3. Create Owner 2
    const o2Res = await request(app).post('/api/auth/register').send({
      name: 'Owner Charlie',
      email: 'charlie@example.com',
      password: 'Password123',
      role: 'owner'
    });
    owner2Token = o2Res.body.data.token;
    owner2User = o2Res.body.data.user;

    // 4. Create Admin directly in DB
    adminUser = await User.create({
      name: 'Admin System',
      email: 'admin@test.com',
      password: 'AdminPassword123',
      role: ROLES.ADMIN,
      isActive: true
    });
    const adminLoginRes = await request(app).post('/api/auth/login').send({
      email: 'admin@test.com',
      password: 'AdminPassword123'
    });
    adminToken = adminLoginRes.body.data.token;

    // 5. Owner 1 creates Restaurant 1
    const r1 = await Restaurant.create({
      owner: owner1User.id,
      name: "Bob's Bistro",
      description: 'Charming French bistro with artisan baguettes and fresh wine.',
      cuisine: ['French', 'Bistro'],
      address: { city: 'Boston', street: '123 Harbor St' },
      contact: { phone: '555-1234' },
      approvalStatus: APPROVAL_STATUS.PENDING,
      isActive: true
    });
    restaurant1 = r1;
  });

  it('should prevent customer from creating a restaurant', async () => {
    const res = await request(app)
      .post('/api/restaurants')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Unauthorized Diner',
        description: 'Should fail',
        cuisine: ['Fast Food'],
        address: { city: 'Boston' },
        contact: { phone: '555-9999' }
      });

    expect(res.status).toBe(403);
  });

  it('should prevent Owner 2 from updating Owner 1 restaurant', async () => {
    const res = await request(app)
      .put(`/api/restaurants/${restaurant1._id}`)
      .set('Authorization', `Bearer ${owner2Token}`)
      .send({
        name: "Hacked by Owner 2"
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should allow Owner 1 to update their own restaurant', async () => {
    const res = await request(app)
      .put(`/api/restaurants/${restaurant1._id}`)
      .set('Authorization', `Bearer ${owner1Token}`)
      .send({
        name: "Bob's Updated Bistro"
      });

    expect(res.status).toBe(200);
    expect(res.body.data.restaurant.name).toBe("Bob's Updated Bistro");
  });

  it('should hide pending restaurants from public discovery API', async () => {
    const res = await request(app).get('/api/restaurants');
    expect(res.status).toBe(200);
    expect(res.body.data.restaurants.length).toBe(0);
  });

  it('should allow admin to approve restaurant and make it visible to public', async () => {
    // Admin approves
    const reviewRes = await request(app)
      .patch(`/api/admin/restaurants/${restaurant1._id}/review`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ action: 'approve' });

    expect(reviewRes.status).toBe(200);
    expect(reviewRes.body.data.restaurant.approvalStatus).toBe('approved');

    // Check public discovery
    const pubRes = await request(app).get('/api/restaurants');
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.data.restaurants.length).toBe(1);
    expect(pubRes.body.data.restaurants[0].name).toBe("Bob's Bistro");
  });
});
