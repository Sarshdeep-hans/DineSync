const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');
const Restaurant = require('../src/models/Restaurant');
const MenuItem = require('../src/models/MenuItem');
const { APPROVAL_STATUS } = require('../src/config/constants');

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe('Menu Management Suite', () => {
  let ownerToken, otherOwnerToken, customerToken;
  let restaurant;

  beforeEach(async () => {
    // Owner
    const oRes = await request(app).post('/api/auth/register').send({
      name: 'Chef Gordon',
      email: 'gordon@example.com',
      password: 'Password123',
      role: 'owner'
    });
    ownerToken = oRes.body.data.token;

    // Other Owner
    const o2Res = await request(app).post('/api/auth/register').send({
      name: 'Chef Ramsay',
      email: 'ramsay@example.com',
      password: 'Password123',
      role: 'owner'
    });
    otherOwnerToken = o2Res.body.data.token;

    // Customer
    const cRes = await request(app).post('/api/auth/register').send({
      name: 'Diner Dave',
      email: 'dave@example.com',
      password: 'Password123',
      role: 'customer'
    });
    customerToken = cRes.body.data.token;

    // Create Restaurant
    restaurant = await Restaurant.create({
      owner: oRes.body.data.user.id,
      name: 'Gordon Grill',
      description: 'Steaks & Fine Dining',
      cuisine: ['Steakhouse'],
      address: { city: 'London' },
      contact: { phone: '123-456' },
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });
  });

  it('should allow owner to create a menu item', async () => {
    const res = await request(app)
      .post(`/api/menu/restaurant/${restaurant._id}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        name: 'Prime Ribeye Steak',
        description: 'Dry-aged 30 days served with roasted bone marrow butter',
        category: 'Main Course',
        price: 45,
        dietaryType: 'Non-Veg'
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.menuItem.name).toBe('Prime Ribeye Steak');
    expect(res.body.data.menuItem.price).toBe(45);
  });

  it('should prevent another owner from adding a menu item to this restaurant', async () => {
    const res = await request(app)
      .post(`/api/menu/restaurant/${restaurant._id}`)
      .set('Authorization', `Bearer ${otherOwnerToken}`)
      .send({
        name: 'Unauthorized Risotto',
        category: 'Main Course',
        price: 25
      });

    expect(res.status).toBe(403);
  });

  it('should prevent customer from adding a menu item', async () => {
    const res = await request(app)
      .post(`/api/menu/restaurant/${restaurant._id}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Unauthorized Burger',
        category: 'Main Course',
        price: 15
      });

    expect(res.status).toBe(403);
  });

  it('should allow public access to retrieve menu items', async () => {
    await MenuItem.create({
      restaurant: restaurant._id,
      name: 'Caesar Salad',
      category: 'Appetizer',
      price: 14,
      isAvailable: true
    });

    const res = await request(app).get(`/api/menu/restaurant/${restaurant._id}`);
    expect(res.status).toBe(200);
    expect(res.body.data.count).toBe(1);
    expect(res.body.data.menuItems[0].name).toBe('Caesar Salad');
  });

  it('should toggle menu item availability', async () => {
    const item = await MenuItem.create({
      restaurant: restaurant._id,
      name: 'Molten Lava Cake',
      category: 'Dessert',
      price: 12,
      isAvailable: true
    });

    const res = await request(app)
      .patch(`/api/menu/${item._id}/toggle-availability`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.menuItem.isAvailable).toBe(false);
  });
});
