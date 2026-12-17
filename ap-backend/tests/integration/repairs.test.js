import { describe, test, expect, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';

const state = {};
let ctx;
let tokens;

const repairRow = (overrides = {}) => ({
  id: 50,
  user_id: 1,
  order_id: 7,
  product_id: 3,
  warranty_id: null,
  service_center_id: 4,
  issue_description: 'Screen flickers when charging',
  issue_category: 'hardware',
  images: '[]',
  status: 'pending',
  priority: 'medium',
  repair_cost: null,
  is_encrypted: 1,
  encrypted_data: state.encrypted,
  product_name: 'Laptop',
  product_sku: 'APS-3',
  product_images: '[]',
  center_name: 'Center 4',
  payment_state: null,
  ...overrides,
});

const body = {
  productId: 3,
  orderId: 7,
  issueDescription: 'Screen flickers when charging',
  issueCategory: 'hardware',
  contactPhone: '0901234567',
  contactAddress: '1 Secret Street',
  serviceCenterId: 4,
  privacyConsent: true,
  shareInfoWithCenter: true,
};

beforeAll(async () => {
  ctx = await createTestApp([
    [
      /FROM service_centers sc WHERE sc\.id = \?/,
      () => [{ id: 4, name: 'Center 4', is_active: 1, opening_hours: '{}', services: '[]' }],
    ],
    [
      /^SELECT o\.id AS order_id, o\.user_id, oi\.product_id FROM orders o/,
      () => [{ order_id: 7, user_id: 1, product_id: 3 }],
    ],
    [
      /^INSERT INTO repair_requests/,
      (params) => {
        state.insertParams = params;
        state.encrypted = params[params.length - 1];
        return { insertId: 50 };
      },
    ],
    [
      /^INSERT INTO repair_timelines/,
      (params) => {
        state.timeline.push(params);
        return {};
      },
    ],
    [/^INSERT INTO repair_services/, () => ({ insertId: 1 })],
    [
      /^INSERT INTO privacy_logs/,
      (params) => {
        state.privacyLogs.push(params);
        return {};
      },
    ],
    [/FROM repair_requests r JOIN products p/, () => (state.repair ? [state.repair] : [])],
    [/^SELECT \* FROM repair_requests WHERE id = \?/, () => (state.repair ? [state.repair] : [])],
    [/FROM repair_services rs JOIN service_centers/, () => state.services],
    [
      /FROM repair_services WHERE repair_id = \? AND technician_id = \?/,
      () => (state.assigned ? [{ id: 1 }] : []),
    ],
    [
      /^UPDATE repair_requests SET/,
      (params) => {
        state.updates.push(params);
        return {};
      },
    ],
  ]);
  tokens = {
    customer: {
      Authorization: `Bearer ${ctx.addUser(1, 'customer', { email: 'c@example.com', full_name: 'Nguyen Van A' })}`,
    },
    other: { Authorization: `Bearer ${ctx.addUser(2, 'customer')}` },
    admin: { Authorization: `Bearer ${ctx.addUser(3, 'admin')}` },
    staff: { Authorization: `Bearer ${ctx.addUser(4, 'staff')}` },
    technician: { Authorization: `Bearer ${ctx.addUser(5, 'technician')}` },
  };
});

beforeEach(() => {
  state.timeline = [];
  state.privacyLogs = [];
  state.updates = [];
  state.services = [];
  state.assigned = false;
  state.repair = null;
});

describe('creating a repair request', () => {
  test('requires explicit consent before sharing data with a service center', async () => {
    const res = await request(ctx.app)
      .post('/api/repairs')
      .set(tokens.customer)
      .send({ ...body, privacyConsent: false });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('PRIVACY_CONSENT_REQUIRED');
    expect(ctx.calls.some((call) => call.sql.startsWith('INSERT INTO repair_requests'))).toBe(
      false
    );
  });

  test('stores personal data AES-256 encrypted and never in plain text', async () => {
    state.repair = null;
    const res = await request(ctx.app).post('/api/repairs').set(tokens.customer).send(body);

    const { EncryptionService } = await import('../../src/services/encryptionService.js');
    const stored = state.insertParams[state.insertParams.length - 1];
    expect(stored).not.toContain('0901234567');
    expect(stored).not.toContain('Secret Street');
    expect(EncryptionService.decryptObject(stored)).toEqual({
      phone: '0901234567',
      address: '1 Secret Street',
      fullName: 'Nguyen Van A',
      email: 'c@example.com',
    });
    expect(res.status).not.toBe(400);
  });

  test('self-repair needs no consent and creates no service entry', async () => {
    const {
      serviceCenterId: _omit,
      privacyConsent: _p,
      shareInfoWithCenter: _s,
      ...selfRepair
    } = body;
    await request(ctx.app).post('/api/repairs').set(tokens.customer).send(selfRepair);
    expect(ctx.calls.some((call) => call.sql.startsWith('INSERT INTO repair_requests'))).toBe(true);
    expect(state.insertParams[4]).toBeNull();
  });

  test('customers cannot create requests on behalf of other customers', async () => {
    const res = await request(ctx.app)
      .post('/api/repairs')
      .set(tokens.customer)
      .send({ ...body, customerId: 2 });
    expect(res.status).toBe(403);
  });

  test('rejects too-short descriptions and bad phone numbers', async () => {
    const res = await request(ctx.app)
      .post('/api/repairs')
      .set(tokens.customer)
      .send({ ...body, issueDescription: 'short', contactPhone: 'abc' });
    expect(res.status).toBe(400);
  });
});

describe('reading a repair request', () => {
  beforeEach(async () => {
    // Make sure there is encrypted data to read back
    await request(ctx.app).post('/api/repairs').set(tokens.customer).send(body);
    state.privacyLogs = [];
    state.repair = repairRow();
  });

  test('another customer cannot see it', async () => {
    const res = await request(ctx.app).get('/api/repairs/50').set(tokens.other);
    expect(res.status).toBe(403);
  });

  test('the owner sees their own decrypted contact data, without raw ciphertext', async () => {
    const res = await request(ctx.app).get('/api/repairs/50').set(tokens.customer);
    expect(res.status).toBe(200);
    expect(res.body.data.contact_phone).toBe('0901234567');
    expect(JSON.stringify(res.body)).not.toContain('encrypted_data');
    expect(state.privacyLogs).toHaveLength(0);
  });

  test('admin access is decrypted and written to the privacy audit log', async () => {
    const res = await request(ctx.app).get('/api/repairs/50').set(tokens.admin);
    expect(res.status).toBe(200);
    expect(res.body.data.contact.phone).toBe('0901234567');
    expect(state.privacyLogs).toHaveLength(1);
    const [repairId, userId, action, accessedBy, role] = state.privacyLogs[0];
    expect([repairId, userId, action, accessedBy, role]).toEqual([50, 1, 'decrypt', 3, 'admin']);
  });

  test('a technician who is not assigned is denied, an assigned one is audited', async () => {
    const denied = await request(ctx.app).get('/api/repairs/50').set(tokens.technician);
    expect(denied.status).toBe(403);

    state.assigned = true;
    const allowed = await request(ctx.app).get('/api/repairs/50').set(tokens.technician);
    expect(allowed.status).toBe(200);
    expect(state.privacyLogs[0][4]).toBe('technician');
  });
});

describe('repair workflow rules', () => {
  beforeEach(() => {
    state.repair = repairRow();
  });

  test('only valid status transitions are allowed', async () => {
    const res = await request(ctx.app)
      .put('/api/repairs/50/status')
      .set(tokens.admin)
      .send({ status: 'completed' });
    expect(res.status).toBe(400);
  });

  test('a repair cannot be completed before a cost is set', async () => {
    state.repair = repairRow({ status: 'in_progress', repair_cost: null });
    const res = await request(ctx.app)
      .put('/api/repairs/50/status')
      .set(tokens.admin)
      .send({ status: 'completed' });
    expect(res.status).toBe(400);
  });

  test('only admins change status; staff and customers are refused', async () => {
    expect(
      (
        await request(ctx.app)
          .put('/api/repairs/50/status')
          .set(tokens.customer)
          .send({ status: 'accepted' })
      ).status
    ).toBe(403);
    expect(
      (
        await request(ctx.app)
          .put('/api/repairs/50/status')
          .set(tokens.staff)
          .send({ status: 'accepted' })
      ).status
    ).toBe(403);
  });

  test('assigning a service center needs privacy consent', async () => {
    const res = await request(ctx.app)
      .put('/api/repairs/50/assign')
      .set(tokens.admin)
      .send({ serviceCenterId: 4 });
    expect(res.status).toBe(400);
  });

  test('ratings need a completed repair with a service center', async () => {
    const res = await request(ctx.app)
      .put('/api/repairs/50/rate')
      .set(tokens.customer)
      .send({ rating: 5 });
    expect(res.status).toBe(400);
  });

  test('payment is only possible once the repair is completed and priced', async () => {
    const res = await request(ctx.app)
      .put('/api/repairs/50/payment')
      .set(tokens.customer)
      .send({ method: 'cod' });
    expect(res.status).toBe(400);
  });

  test('customers can only cancel pending/active repairs they own', async () => {
    const other = await request(ctx.app).delete('/api/repairs/50').set(tokens.other);
    expect(other.status).toBe(403);

    state.repair = repairRow({ status: 'completed' });
    const done = await request(ctx.app).delete('/api/repairs/50').set(tokens.customer);
    expect(done.status).toBe(400);
  });

  test('rejects non-numeric ids', async () => {
    const res = await request(ctx.app).get('/api/repairs/abc').set(tokens.admin);
    expect(res.status).toBe(400);
  });
});
