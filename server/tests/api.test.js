import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Restro Express API Integration Tests', () => {
  it('GET /api/health returns service status ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/menu returns dishes and supports vegetarian filter', async () => {
    const allRes = await request(app).get('/api/menu');
    expect(allRes.status).toBe(200);
    expect(allRes.body.success).toBe(true);
    expect(allRes.body.dishes.length).toBeGreaterThanOrEqual(8);

    const vegRes = await request(app).get('/api/menu?isVeg=true');
    expect(vegRes.status).toBe(200);
    expect(vegRes.body.dishes.every((d) => d.isVeg === true)).toBe(true);
  });

  it('GET /api/reviews only returns approved reviews publicly', async () => {
    const res = await request(app).get('/api/reviews');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.reviews.every((r) => r.isApproved === true)).toBe(true);
  });

  it('GET /api/bookings/availability detects Friday closures and open Saturdays', async () => {
    // 2026-11-20 is a Friday
    const fridayRes = await request(app).get('/api/bookings/availability?date=2026-11-20');
    expect(fridayRes.status).toBe(200);
    expect(fridayRes.body.isClosed).toBe(true);
    expect(fridayRes.body.availableSlots).toEqual([]);

    // 2026-11-21 is a Saturday
    const satRes = await request(app).get('/api/bookings/availability?date=2026-11-21');
    expect(satRes.status).toBe(200);
    expect(satRes.body.isClosed).toBe(false);
    expect(satRes.body.availableSlots.length).toBeGreaterThan(0);
  });

  it('POST /api/bookings creates a reservation and rejects invalid input', async () => {
    const invalidRes = await request(app).post('/api/bookings').send({ name: 'A' });
    expect(invalidRes.status).toBe(400);

    const validRes = await request(app).post('/api/bookings').send({
      name: 'Supertest Diner',
      phone: '+1 212 555 0199',
      email: 'supertest@example.com',
      date: '2026-12-19', // Saturday
      time: '19:00',
      guests: 2,
      specialRequests: 'Quiet corner',
    });

    expect(validRes.status).toBe(201);
    expect(validRes.body.success).toBe(true);
    expect(validRes.body.booking.bookingCode).toMatch(/^RES-\d{6}$/);
  });

  it('Auth & RBAC: blocks regular user from /api/admin/stats and allows ADMIN', async () => {
    const userAgent = request.agent(app);
    const userLogin = await userAgent
      .post('/api/auth/login')
      .send({ email: 'eleanor@example.com', password: 'User@123' });
    expect(userLogin.status).toBe(200);

    const meRes = await userAgent.get('/api/auth/me');
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.role).toBe('USER');

    const forbiddenRes = await userAgent.get('/api/admin/stats');
    expect(forbiddenRes.status).toBe(403);

    const adminAgent = request.agent(app);
    const adminLogin = await adminAgent
      .post('/api/auth/login')
      .send({ email: 'admin@restro.com', password: 'Admin@123' });
    expect(adminLogin.status).toBe(200);

    const statsRes = await adminAgent.get('/api/admin/stats');
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.stats).toBeDefined();
  });

  it('POST /api/ai/chat returns recommendation and validates empty input', async () => {
    const emptyRes = await request(app).post('/api/ai/chat').send({ message: '   ' });
    expect(emptyRes.status).toBe(400);

    const chatRes = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'Suggest vegetarian dishes please' });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.success).toBe(true);
    expect(typeof chatRes.body.reply).toBe('string');
  });
});
