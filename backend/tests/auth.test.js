const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const User = require('../src/models/User');

let mongoServer;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  await User.deleteMany({});
});

describe('Auth API Endpoints', () => {
  it('should register a new client successfully', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      fullName: 'Upeka Mahanama',
      email: 'upeka@example.com',
      phone: '0771234567',
      password: 'password123',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user.email).toBe('upeka@example.com');
  });

  it('should prevent duplicate email registration', async () => {
    await User.create({
      fullName: 'Upeka',
      email: 'dup@example.com',
      phone: '0771111111',
      password: 'password123',
    });

    const res = await request(app).post('/api/auth/signup').send({
      fullName: 'Upeka 2',
      email: 'dup@example.com',
      phone: '0772222222',
      password: 'password123',
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toBe('Email is already registered');
  });

  it('should login an existing user and return a JWT token', async () => {
    await request(app).post('/api/auth/signup').send({
      fullName: 'Test Client',
      email: 'client@example.com',
      phone: '0779999999',
      password: 'secretpassword',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'client@example.com',
      password: 'secretpassword',
    });

    expect(res.statusCode).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body).toHaveProperty('token');
  });
});