import * as Category from '../models/Category.js';
import * as Brand from '../models/Brand.js';
import { slugify } from '../utils/slug.js';
import { badRequest, conflict, notFound } from '../utils/errors.js';

const KINDS = {
  category: { model: Category, label: 'Category' },
  brand: { model: Brand, label: 'Brand' },
};

export const list = (kind, status) => KINDS[kind].model.list(status);

async function load(kind, id) {
  const item = await KINDS[kind].model.findById(id);
  if (!item) throw notFound(`${KINDS[kind].label} not found`);
  return item;
}

// An item that still has visible products cannot be hidden, otherwise those products lose their filter
async function assertNotInUse(kind, id) {
  const inUse = await KINDS[kind].model.countActiveProducts(id);
  if (inUse > 0) {
    throw conflict(
      `${KINDS[kind].label} is used by ${inUse} product(s). Move or delete them first`
    );
  }
}

export async function create(kind, data) {
  const values = { ...data };
  if (kind === 'category') {
    values.slug = values.slug || slugify(values.name);
    if (!values.slug) throw badRequest('Could not build a slug from the name, please provide one');
  }
  return KINDS[kind].model.create(values);
}

export async function update(kind, id, data) {
  const current = await load(kind, id);
  if (data.isActive === false && current.is_active) await assertNotInUse(kind, id);
  return KINDS[kind].model.update(id, data);
}

export async function remove(kind, id) {
  const current = await load(kind, id);
  if (current.is_active) await assertNotInUse(kind, id);
  await KINDS[kind].model.deactivate(id);
}
