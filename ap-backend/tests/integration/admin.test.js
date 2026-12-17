import { describe, test, expect, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';

const state = {};
let ctx;
let tokens;

beforeAll(async () => {
  ctx = await createTestApp([
    [/SELECT COUNT\(\*\) AS total, COALESCE\(SUM\(r\.status/, () => [{ total: 4, done: 2 }]],
    [/SELECT COUNT\(\*\) AS total FROM repair_requests r WHERE r\.status IN/, () => [{ total: 3 }]],
    [/SELECT COALESCE\(SUM\(CASE WHEN/, () => [{ current_total: 100, previous_total: 50 }]],
    [/AS bucket, COALESCE\(SUM/, () => []],
    [
      /SELECT COUNT\(\*\) AS total FROM users WHERE role = 'admin' AND is_active = true/,
      () => [{ total: state.admins }],
    ],
    [/^SELECT COUNT\(\*\) AS total FROM users/, () => [{ total: 1 }]],
    [
      /^SELECT \* FROM users .*ORDER BY/,
      (params) => {
        state.listParams = params;
        return [
          {
            id: 7,
            email: 'staff@example.com',
            full_name: 'Staff',
            role: 'staff',
            is_active: 1,
            password_hash: 'secret-hash',
          },
        ];
      },
    ],
    [
      /^SELECT \* FROM users WHERE email = \?/,
      ([email]) => (state.emailTaken ? [{ id: 99, email }] : []),
    ],
    [
      /^INSERT INTO users/,
      (params) => {
        state.insertParams = params;
        return { insertId: 20 };
      },
    ],
    [
      /^UPDATE users SET/,
      (params) => {
        state.updates.push(params);
        return {};
      },
    ],
    [
      /^UPDATE user_sessions SET revoked_at/,
      (params) => {
        state.revoked.push(params);
        return {};
      },
    ],
  ]);
  tokens = {
    customer: { Authorization: `Bearer ${ctx.addUser(1, 'customer')}` },
    staff: { Authorization: `Bearer ${ctx.addUser(2, 'staff')}` },
    technician: { Authorization: `Bearer ${ctx.addUser(3, 'technician')}` },
    admin: { Authorization: `Bearer ${ctx.addUser(4, 'admin')}` },
  };
  ctx.addUser(5, 'admin');
  ctx.addUser(7, 'staff');
  ctx.addUser(20, 'staff', { email: 'new@example.com' });
});

beforeEach(() => {
  state.admins = 2;
  state.emailTaken = false;
  state.updates = [];
  state.revoked = [];
  ctx.calls.length = 0;
});

describe('GET /api/admin/dashboard', () => {
  test('is closed to customers and anonymous visitors', async () => {
    expect((await request(ctx.app).get('/api/admin/dashboard')).status).toBe(401);
    expect((await request(ctx.app).get('/api/admin/dashboard').set(tokens.customer)).status).toBe(
      403
    );
  });

  test('admin gets revenue, orders and customer KPIs with change versus the previous period', async () => {
    const res = await request(ctx.app).get('/api/admin/dashboard?range=week').set(tokens.admin);
    expect(res.status).toBe(200);
    const { data } = res.body;
    expect(data.role).toBe('admin');
    expect(data.range).toBe('week');
    expect(data.kpis.map((kpi) => kpi.key)).toEqual([
      'revenue',
      'orders',
      'customers',
      'repairs',
      'pending',
    ]);
    expect(data.kpis[0]).toMatchObject({ value: 200, change: 100, format: 'currency' });
    expect(data.highlight.labels).toHaveLength(12);
    expect(data.highlight.series).toHaveLength(2);
    expect(data.highlight.series[0].data).toHaveLength(12);
    expect(data.bars.data).toHaveLength(7);
    expect(data.donut.percent).toBe(50);
  });

  test('the range changes the period length used in SQL', async () => {
    await request(ctx.app).get('/api/admin/dashboard?range=year').set(tokens.admin);
    const periodQuery = ctx.calls.find((call) =>
      call.sql.startsWith('SELECT COALESCE(SUM(CASE WHEN')
    );
    expect(periodQuery.params[0]).toBe(365);
    expect(periodQuery.params.at(-1)).toBe(730);
  });

  test('rejects unknown ranges', async () => {
    expect(
      (await request(ctx.app).get('/api/admin/dashboard?range=decade').set(tokens.admin)).status
    ).toBe(400);
  });

  test('staff see repair metrics only, without revenue figures', async () => {
    const res = await request(ctx.app).get('/api/admin/dashboard').set(tokens.staff);
    expect(res.status).toBe(200);
    expect(res.body.data.kpis.map((kpi) => kpi.key)).toEqual([
      'new',
      'pending',
      'active',
      'completed',
    ]);
    expect(JSON.stringify(res.body)).not.toContain('currency');
    expect(res.body.data.donut.percent).toBe(50);
  });

  test('technicians are scoped to their own assigned repairs', async () => {
    const res = await request(ctx.app).get('/api/admin/dashboard').set(tokens.technician);
    expect(res.status).toBe(200);
    const scoped = ctx.calls.filter((call) => call.sql.includes('rs.technician_id = ?'));
    expect(scoped.length).toBeGreaterThan(3);
    expect(scoped.every((call) => call.params.includes(3))).toBe(true);
  });
});

describe('account management', () => {
  test('only admins can list or create accounts', async () => {
    for (const role of ['customer', 'staff', 'technician']) {
      expect((await request(ctx.app).get('/api/admin/users').set(tokens[role])).status).toBe(403);
      expect(
        (await request(ctx.app).post('/api/admin/users').set(tokens[role]).send({})).status
      ).toBe(403);
    }
  });

  test('lists accounts with filters and never exposes password hashes', async () => {
    const res = await request(ctx.app)
      .get('/api/admin/users?role=staff-roles&status=active&search=sta&page=1&limit=5')
      .set(tokens.admin);
    expect(res.status).toBe(200);
    expect(res.body.data[0]).toMatchObject({
      id: 7,
      fullName: 'Staff',
      role: 'staff',
      isActive: true,
    });
    expect(JSON.stringify(res.body)).not.toContain('secret-hash');
    expect(res.body.pagination.total).toBe(1);
    const query = ctx.calls.find(
      (call) => call.sql.includes('FROM users WHERE') && call.sql.includes('ORDER BY')
    );
    expect(query.sql).toContain("role <> 'customer'");
    expect(query.params).toEqual(['%sta%', '%sta%', 5, 0]);
  });

  test('creates business accounts with a hashed password and a restricted role list', async () => {
    const created = await request(ctx.app).post('/api/admin/users').set(tokens.admin).send({
      email: 'New@Example.com',
      password: 'password123',
      fullName: 'New Tech',
      role: 'technician',
    });
    expect(created.status).toBe(201);
    expect(state.insertParams[0]).toBe('new@example.com');
    expect(state.insertParams[1]).toMatch(/^\$2[aby]\$/);
    expect(state.insertParams[4]).toBe('technician');

    const customerRole = await request(ctx.app)
      .post('/api/admin/users')
      .set(tokens.admin)
      .send({ email: 'x@example.com', password: 'password123', fullName: 'X Y', role: 'customer' });
    expect(customerRole.status).toBe(400);
  });

  test('rejects duplicate emails', async () => {
    state.emailTaken = true;
    const res = await request(ctx.app).post('/api/admin/users').set(tokens.admin).send({
      email: 'dup@example.com',
      password: 'password123',
      fullName: 'Dup User',
      role: 'staff',
    });
    expect(res.status).toBe(409);
  });

  test('deactivating an account revokes all of its sessions', async () => {
    const res = await request(ctx.app)
      .put('/api/admin/users/7')
      .set(tokens.admin)
      .send({ isActive: false });
    expect(res.status).toBe(200);
    expect(state.updates[0]).toEqual([false, 7]);
    expect(state.revoked).toEqual([[7, '']]);
  });

  test('admins cannot demote or deactivate themselves', async () => {
    const demote = await request(ctx.app)
      .put('/api/admin/users/4')
      .set(tokens.admin)
      .send({ role: 'staff' });
    const deactivate = await request(ctx.app).delete('/api/admin/users/4').set(tokens.admin);
    expect(demote.status).toBe(400);
    expect(deactivate.status).toBe(400);
    expect(state.updates).toHaveLength(0);
  });

  test('the last active admin cannot be removed', async () => {
    state.admins = 1;
    const res = await request(ctx.app)
      .put('/api/admin/users/5')
      .set(tokens.admin)
      .send({ role: 'staff' });
    expect(res.status).toBe(400);
    expect(state.updates).toHaveLength(0);

    state.admins = 2;
    const ok = await request(ctx.app)
      .put('/api/admin/users/5')
      .set(tokens.admin)
      .send({ role: 'staff' });
    expect(ok.status).toBe(200);
  });

  test('unknown users give 404', async () => {
    expect(
      (
        await request(ctx.app)
          .put('/api/admin/users/999')
          .set(tokens.admin)
          .send({ isActive: true })
      ).status
    ).toBe(404);
  });
});
