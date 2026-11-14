const request = require('supertest');
const app = require('../src/app');
const { connectTestDB, disconnectTestDB, clearTestDB } = require('./setup');
const Restaurant = require('../src/models/Restaurant');
const RestaurantTable = require('../src/models/RestaurantTable');
const Reservation = require('../src/models/Reservation');
const { APPROVAL_STATUS, RESERVATION_STATUS } = require('../src/config/constants');

beforeAll(async () => {
  await connectTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

beforeEach(async () => {
  await clearTestDB();
});

describe('Reservation & Conflict Prevention Suite', () => {
  let customerToken, customer2Token, ownerToken;
  let approvedRestaurant, unapprovedRestaurant;
  let table1, table2;
  const bookingDate = '2026-11-20'; // Future date

  beforeEach(async () => {
    // Customer 1
    const c1 = await request(app).post('/api/auth/register').send({
      name: 'Emma Customer',
      email: 'emma@example.com',
      password: 'Password123',
      role: 'customer'
    });
    customerToken = c1.body.data.token;

    // Customer 2
    const c2 = await request(app).post('/api/auth/register').send({
      name: 'Oliver Diner',
      email: 'oliver@example.com',
      password: 'Password123',
      role: 'customer'
    });
    customer2Token = c2.body.data.token;

    // Owner 1
    const o = await request(app).post('/api/auth/register').send({
      name: 'Restaurant Owner',
      email: 'owner@bistro.com',
      password: 'Password123',
      role: 'owner'
    });
    ownerToken = o.body.data.token;

    // Owner 2
    const o2 = await request(app).post('/api/auth/register').send({
      name: 'Second Owner',
      email: 'owner2@bistro.com',
      password: 'Password123',
      role: 'owner'
    });

    // Approved Restaurant (operating 12:00 - 22:00)
    approvedRestaurant = await Restaurant.create({
      owner: o.body.data.user.id,
      name: 'Le Bistro Parisien',
      description: 'Fine French Bistro',
      cuisine: ['French'],
      address: { city: 'Paris' },
      contact: { phone: '111-222' },
      operatingHours: {
        open: '12:00',
        close: '22:00',
        daysOpen: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
      },
      approvalStatus: APPROVAL_STATUS.APPROVED,
      isActive: true
    });

    // Unapproved Restaurant
    unapprovedRestaurant = await Restaurant.create({
      owner: o2.body.data.user.id,
      name: 'Pending Eatery',
      description: 'Not yet verified',
      cuisine: ['Fusion'],
      address: { city: 'Paris' },
      contact: { phone: '333-444' },
      approvalStatus: APPROVAL_STATUS.PENDING,
      isActive: true
    });

    // Tables in approved restaurant
    table1 = await RestaurantTable.create({
      restaurant: approvedRestaurant._id,
      tableNumber: 'T1',
      capacity: 2,
      location: 'Indoor'
    });

    table2 = await RestaurantTable.create({
      restaurant: approvedRestaurant._id,
      tableNumber: 'T2',
      capacity: 4,
      location: 'Outdoor'
    });
  });

  it('should allow customer to create a reservation for an approved restaurant', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        restaurantId: approvedRestaurant._id,
        reservationDate: bookingDate,
        reservationTime: '18:00',
        guestCount: 2
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.reservation.status).toBe(RESERVATION_STATUS.PENDING);
    expect(res.body.data.reservation.guestCount).toBe(2);
  });

  it('should reject reservation creation for unapproved restaurants', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        restaurantId: unapprovedRestaurant._id,
        reservationDate: bookingDate,
        reservationTime: '18:00',
        guestCount: 2
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/not approved/i);
  });

  it('should reject booking outside operating hours (e.g. 02:00 AM)', async () => {
    const res = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        restaurantId: approvedRestaurant._id,
        reservationDate: bookingDate,
        reservationTime: '02:00',
        guestCount: 2
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/outside operating hours/i);
  });

  it('should prevent overlapping reservations on the same table (conflict detection)', async () => {
    // 1. First booking takes Table 1 at 19:00 (duration: 90 mins -> until 20:30)
    const booking1 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        restaurantId: approvedRestaurant._id,
        tableId: table1._id,
        reservationDate: bookingDate,
        reservationTime: '19:00',
        guestCount: 2
      });

    expect(booking1.status).toBe(201);

    // 2. Second booking attempts to book Table 1 at 19:30 (overlaps with 19:00-20:30!)
    const booking2 = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customer2Token}`)
      .send({
        restaurantId: approvedRestaurant._id,
        tableId: table1._id,
        reservationDate: bookingDate,
        reservationTime: '19:30',
        guestCount: 2
      });

    expect(booking2.status).toBe(409);
    expect(booking2.body.success).toBe(false);
    expect(booking2.body.message).toMatch(/already booked/i);
  });

  it('should allow customer to cancel their own reservation', async () => {
    const booking = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        restaurantId: approvedRestaurant._id,
        reservationDate: bookingDate,
        reservationTime: '18:00',
        guestCount: 2
      });

    const resId = booking.body.data.reservation._id;

    const cancelRes = await request(app)
      .patch(`/api/reservations/${resId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.reservation.status).toBe(RESERVATION_STATUS.CANCELLED);
  });

  it('should allow owner to confirm a reservation', async () => {
    const booking = await request(app)
      .post('/api/reservations')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        restaurantId: approvedRestaurant._id,
        reservationDate: bookingDate,
        reservationTime: '18:00',
        guestCount: 2
      });

    const resId = booking.body.data.reservation._id;

    const confirmRes = await request(app)
      .patch(`/api/reservations/${resId}/status`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ status: 'confirmed' });

    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.reservation.status).toBe('confirmed');
  });
});
