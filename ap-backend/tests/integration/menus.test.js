import { describe, test, expect, beforeAll, beforeEach } from '@jest/globals';
import request from 'supertest';
import { createTestApp } from '../helpers/mockDb.js';

// A tiny in-memory menu_items table so the tree rules run against realistic data
const db = { items: [], nextId: 1 };
let ctx;
let admin;
let customer;

const item = (id, parent, label, sort, extra = {}) => ({
  id,
  parent_id: parent,
  label,
  url: `/${label}`,
  sort_order: sort,
  is_active: 1,
  ...extra,
});

const sorted = () =>
  [...db.items]
    .sort((a, b) => a.sort_order - b.sort_order || a.id - b.id)
    .map((row) => ({ ...row }));

const descendantsOf = (id) => {
  const ids = new Set([id]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const row of db.items) {
      if (row.parent_id !== null && ids.has(row.parent_id) && !ids.has(row.id)) {
        ids.add(row.id);
        grew = true;
      }
    }
  }
  return ids;
};

beforeAll(async () => {
  ctx = await createTestApp([
    [/^SELECT \* FROM menu_items ORDER BY/, () => sorted()],
    [
      /^SELECT \* FROM menu_items WHERE id = \?/,
      ([id]) => db.items.filter((row) => row.id === id).map((row) => ({ ...row })),
    ],
    [
      /^INSERT INTO menu_items/,
      ([parentId, label, url, sortOrder, isActive]) => {
        const row = {
          id: db.nextId,
          parent_id: parentId,
          label,
          url,
          sort_order: sortOrder,
          is_active: isActive ? 1 : 0,
        };
        db.nextId += 1;
        db.items.push(row);
        return { insertId: row.id };
      },
    ],
    [
      /^UPDATE menu_items SET sort_order = \?/,
      ([sortOrder, id]) => {
        db.items.find((row) => row.id === id).sort_order = sortOrder;
        return {};
      },
    ],
    [
      /^UPDATE menu_items SET (.+) WHERE id = \?/,
      (params, sql) => {
        const columns = sql
          .match(/SET (.+) WHERE/)[1]
          .split(', ')
          .map((part) => part.split(' = ')[0]);
        const id = params[params.length - 1];
        const row = db.items.find((entry) => entry.id === id);
        columns.forEach((column, index) => {
          row[column] = params[index];
        });
        return {};
      },
    ],
    [
      /^DELETE FROM menu_items WHERE id = \?/,
      ([id]) => {
        const doomed = descendantsOf(id);
        db.items = db.items.filter((row) => !doomed.has(row.id));
        return {};
      },
    ],
  ]);
  admin = { Authorization: `Bearer ${ctx.addUser(1, 'admin')}` };
  customer = { Authorization: `Bearer ${ctx.addUser(2, 'customer')}` };
});

beforeEach(() => {
  // 1 Laptop -> 2 Gaming -> 3 ASUS ; 4 PC ; 5 Hidden -> 6 Child of hidden
  db.items = [
    item(1, null, 'Laptop', 0),
    item(2, 1, 'Gaming', 0),
    item(3, 2, 'ASUS', 0),
    item(4, null, 'PC', 1),
    item(5, null, 'Hidden', 2, { is_active: 0 }),
    item(6, 5, 'ChildOfHidden', 0),
  ];
  db.nextId = 7;
});

describe('GET /api/menus (public)', () => {
  test('returns the visible tree, nested by level and ordered', async () => {
    const res = await request(ctx.app).get('/api/menus');
    expect(res.status).toBe(200);
    const [laptop, pc] = res.body.data;
    expect(res.body.data.map((node) => node.label)).toEqual(['Laptop', 'PC']);
    expect(laptop.children[0].label).toBe('Gaming');
    expect(laptop.children[0].children[0].label).toBe('ASUS');
    expect(pc.children).toEqual([]);
  });

  test('a hidden item hides its whole branch', async () => {
    const res = await request(ctx.app).get('/api/menus');
    expect(JSON.stringify(res.body)).not.toContain('Hidden');
    expect(JSON.stringify(res.body)).not.toContain('ChildOfHidden');
  });
});

describe('admin menu management', () => {
  test('requires the admin role', async () => {
    expect((await request(ctx.app).get('/api/admin/menus')).status).toBe(401);
    for (const call of [
      request(ctx.app).get('/api/admin/menus'),
      request(ctx.app).post('/api/admin/menus').send({ label: 'X' }),
      request(ctx.app).put('/api/admin/menus/1').send({ label: 'X' }),
      request(ctx.app).post('/api/admin/menus/1/move').send({ direction: 'up' }),
      request(ctx.app).delete('/api/admin/menus/1'),
    ]) {
      expect((await call.set(customer)).status).toBe(403);
    }
  });

  test('the admin tree includes hidden items', async () => {
    const res = await request(ctx.app).get('/api/admin/menus').set(admin);
    expect(res.body.data.map((node) => node.label)).toEqual(['Laptop', 'PC', 'Hidden']);
  });

  test('creates an item at the end of its level', async () => {
    const root = await request(ctx.app)
      .post('/api/admin/menus')
      .set(admin)
      .send({ label: 'Apple', url: '/products?category=6' });
    expect(root.status).toBe(201);
    expect(root.body.data).toMatchObject({ parent_id: null, label: 'Apple', sort_order: 3 });

    const child = await request(ctx.app)
      .post('/api/admin/menus')
      .set(admin)
      .send({ label: 'iPad', parentId: 4 });
    expect(child.body.data).toMatchObject({ parent_id: 4, sort_order: 0 });
  });

  test('allows a heading without a link', async () => {
    const res = await request(ctx.app)
      .post('/api/admin/menus')
      .set(admin)
      .send({ label: 'Heading', url: '' });
    expect(res.status).toBe(201);
    expect(res.body.data.url).toBeNull();
  });

  test('rejects unsafe or malformed urls', async () => {
    for (const url of [
      'javascript:alert(1)',
      '//evil.example.com',
      'data:text/html,hi',
      'products',
    ]) {
      const res = await request(ctx.app)
        .post('/api/admin/menus')
        .set(admin)
        .send({ label: 'Bad', url });
      expect(res.status).toBe(400);
    }
    expect(db.items).toHaveLength(6);
  });

  test('accepts internal paths and absolute links', async () => {
    for (const url of ['/products?search=ASUS', 'https://example.com/page']) {
      const res = await request(ctx.app)
        .post('/api/admin/menus')
        .set(admin)
        .send({ label: 'Ok', url });
      expect(res.status).toBe(201);
    }
  });

  test('menus are limited to three levels', async () => {
    const tooDeep = await request(ctx.app)
      .post('/api/admin/menus')
      .set(admin)
      .send({ label: 'Level 4', parentId: 3 });
    expect(tooDeep.status).toBe(400);
    expect(tooDeep.body.message).toMatch(/3 levels/);
    expect(db.items).toHaveLength(6);
  });

  test('unknown parents are rejected', async () => {
    const res = await request(ctx.app)
      .post('/api/admin/menus')
      .set(admin)
      .send({ label: 'Orphan', parentId: 999 });
    expect(res.status).toBe(400);
  });

  test('edits label, url and visibility', async () => {
    const res = await request(ctx.app)
      .put('/api/admin/menus/4')
      .set(admin)
      .send({ label: 'Desktop', isActive: false });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ label: 'Desktop', is_active: false });
    expect(
      (await request(ctx.app).put('/api/admin/menus/999').set(admin).send({ label: 'X' })).status
    ).toBe(404);
  });

  test('moving an item under another keeps its branch and goes to the end of the new level', async () => {
    const res = await request(ctx.app).put('/api/admin/menus/4').set(admin).send({ parentId: 1 });
    expect(res.status).toBe(200);
    expect(db.items.find((row) => row.id === 4)).toMatchObject({ parent_id: 1, sort_order: 1 });
  });

  test('an item cannot be moved under itself or one of its descendants', async () => {
    for (const parentId of [1, 2, 3]) {
      const res = await request(ctx.app).put('/api/admin/menus/1').set(admin).send({ parentId });
      expect(res.status).toBe(400);
    }
    expect(db.items.find((row) => row.id === 1).parent_id).toBeNull();
  });

  test('a branch cannot be moved where it would exceed three levels', async () => {
    // Laptop (3 levels tall) under PC would make 4 levels
    const res = await request(ctx.app).put('/api/admin/menus/1').set(admin).send({ parentId: 4 });
    expect(res.status).toBe(400);
    // a single leaf fits under Gaming (level 3)
    const ok = await request(ctx.app).put('/api/admin/menus/4').set(admin).send({ parentId: 2 });
    expect(ok.status).toBe(200);
  });

  test('moves an item up and down among its siblings', async () => {
    const down = await request(ctx.app)
      .post('/api/admin/menus/1/move')
      .set(admin)
      .send({ direction: 'down' });
    expect(down.status).toBe(200);
    expect(down.body.data.map((node) => node.label).slice(0, 2)).toEqual(['PC', 'Laptop']);

    const up = await request(ctx.app)
      .post('/api/admin/menus/1/move')
      .set(admin)
      .send({ direction: 'up' });
    expect(up.body.data.map((node) => node.label).slice(0, 2)).toEqual(['Laptop', 'PC']);
  });

  test('moving the first item up (or last item down) changes nothing', async () => {
    const before = JSON.stringify(db.items);
    await request(ctx.app).post('/api/admin/menus/1/move').set(admin).send({ direction: 'up' });
    await request(ctx.app).post('/api/admin/menus/5/move').set(admin).send({ direction: 'down' });
    expect(JSON.stringify(db.items)).toBe(before);
  });

  test('ties in sort order are renumbered so a move still works', async () => {
    db.items.forEach((row) => {
      row.sort_order = 0;
    });
    const res = await request(ctx.app)
      .post('/api/admin/menus/4/move')
      .set(admin)
      .send({ direction: 'up' });
    expect(res.body.data.map((node) => node.label).slice(0, 2)).toEqual(['PC', 'Laptop']);
  });

  test('rejects invalid directions', async () => {
    expect(
      (
        await request(ctx.app)
          .post('/api/admin/menus/1/move')
          .set(admin)
          .send({ direction: 'sideways' })
      ).status
    ).toBe(400);
  });

  test('deleting an item removes its whole branch', async () => {
    const res = await request(ctx.app).delete('/api/admin/menus/1').set(admin);
    expect(res.status).toBe(200);
    expect(db.items.map((row) => row.id)).toEqual([4, 5, 6]);
    expect((await request(ctx.app).delete('/api/admin/menus/1').set(admin)).status).toBe(404);
  });
});
