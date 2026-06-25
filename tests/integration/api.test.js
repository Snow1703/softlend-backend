const request = require('supertest');
const jwt = require('jsonwebtoken');
const createApp = require('../../src/app');

process.env.JWT_SECRET = 'test-secret-key';
process.env.ADMIN_EMAIL = 'admin@softlend.com';
process.env.ADMIN_PASSWORD = 'Admin@123';

const app = createApp();

const getAuthToken = () => {
  return jwt.sign({ email: 'admin@softlend.com', role: 'admin' }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

describe('API Integration Tests', () => {
  describe('Health Check', () => {
    it('GET /api/v1/health should return 200', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });

  describe('Authentication', () => {
    it('POST /api/v1/auth/login should return token on valid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@softlend.com', password: 'Admin@123' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBeDefined();
    });

    it('POST /api/v1/auth/login should return 401 on invalid credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'admin@softlend.com', password: 'wrongpassword' });

      expect(res.status).toBe(401);
    });

    it('should return 401 without auth token on protected routes', async () => {
      const res = await request(app).get('/api/v1/customers');
      expect(res.status).toBe(401);
    });
  });

  describe('Customer Validation', () => {
    const token = getAuthToken();

    it('POST /api/v1/customers should return 400 for invalid mobile', async () => {
      const res = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Test User',
          email: 'test@example.com',
          mobile: '12345',
          pan: 'ABCDE1234F',
        });

      expect(res.status).toBe(400);
    });

    it('POST /api/v1/customers should return 400 for invalid PAN', async () => {
      const res = await request(app)
        .post('/api/v1/customers')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Test User',
          email: 'test@example.com',
          mobile: '9876543210',
          pan: 'INVALID',
        });

      expect(res.status).toBe(400);
    });
  });

  describe('404 Handler', () => {
    it('should return 404 for unknown authenticated routes', async () => {
      const token = getAuthToken();
      const res = await request(app)
        .get('/api/v1/unknown-route')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(404);
    });
  });
});
