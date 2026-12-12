const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');
const Booking = require('../src/models/Booking');

let mongoServer;
let clientToken;
let adminToken;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());

  // Create test client
  const clientRes = await request(app).post('/api/auth/signup').send({
    fullName: 'Client One',
    email: 'client1@example.com',
    phone: '0771112222',
    password: 'password123',
  });
  clientToken = clientRes.body.token;

  // Create test admin
  const adminRes = await request(app).post('/api/auth/signup').send({
    fullName: 'Admin User',
    email: 'admin@example.com',
    phone: '0779998888',
    password: 'password123',
    role: 'admin',
  });
  adminToken = adminRes.body.token;
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await Booking.deleteMany({});
});

describe('Service Booking & Status Tracker API', () => {
  it('should fetch available services and time slots', async () => {
    const res = await request(app).get('/api/bookings/services');
    expect(res.statusCode).toBe(200);
    expect(res.body.services.length).toBeGreaterThan(0);
  });

  it('should create a booking and prevent double-booking on the same slot', async () => {
    const bookingPayload = {
      serviceId: 'srv-web-dev',
      bookingDate: '2026-12-20',
      timeSlot: '10:00 AM',
      notes: 'Need help with React & Node architecture',
    };

    // First booking succeeds
    const res1 = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${clientToken}`)
      .send(bookingPayload);

    expect(res1.statusCode).toBe(201);
    expect(res1.body.booking.status).toBe('Pending');

    // Second booking on exact same date & time fails with 409 Conflict
    const res2 = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${clientToken}`)
      .send(bookingPayload);

    expect(res2.statusCode).toBe(409);
  });

  it('should allow admin to confirm a pending booking', async () => {
    const createRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        serviceId: 'srv-ui-ux',
        bookingDate: '2026-12-22',
        timeSlot: '02:00 PM',
      });

    const bookingId = createRes.body.booking._id;

    const statusRes = await request(app)
      .patch(`/api/bookings/${bookingId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Confirmed' });

    expect(statusRes.statusCode).toBe(200);
    expect(statusRes.body.booking.status).toBe('Confirmed');
  });
});