import * as Product from '../models/Product.js';
import * as Category from '../models/Category.js';
import * as Brand from '../models/Brand.js';
import { badRequest, notFound, buildPagination } from '../utils/errors.js';

export async function list(query, paging, status) {
  const { rows, total } = await Product.list(query, paging, status);
  return { rows, pagination: buildPagination(paging, total) };
}

export async function get(id, includeInactive) {
  const product = await Product.findById(id, includeInactive);
  if (!product) throw notFound('Product not found');
  return product;
}

export async function related(id) {
  const product = await get(id);
  return Product.listRelated(product, 5);
}

function assertDiscount(price, discountPrice) {
  if (discountPrice !== undefined && discountPrice !== null && discountPrice >= price) {
    throw badRequest('discountPrice must be lower than price');
  }
}

// Products must point at a visible category/brand (a missing id would otherwise fail on the foreign key)
async function assertCatalogRefs({ categoryId, brandId }) {
  if (categoryId !== undefined) {
    const category = await Category.findById(categoryId);
    if (!category || !category.is_active) throw badRequest('Category not found or hidden');
  }
  if (brandId !== undefined && brandId !== null) {
    const brand = await Brand.findById(brandId);
    if (!brand || !brand.is_active) throw badRequest('Brand not found or hidden');
  }
}

export async function create(data) {
  assertDiscount(data.price, data.discountPrice);
  await assertCatalogRefs(data);
  return Product.create(data);
}

export async function update(id, data) {
  const current = await get(id, true);
  assertDiscount(
    data.price ?? current.price,
    'discountPrice' in data ? data.discountPrice : current.discount_price
  );
  await assertCatalogRefs(data);
  return Product.update(id, data);
}

export async function remove(id) {
  await get(id, true);
  await Product.deactivate(id);
}

export async function listReviews(id, paging) {
  await get(id);
  const { rows, total } = await Product.listReviews(id, paging);
  return { rows, pagination: buildPagination(paging, total) };
}

export async function addReview(id, userId, review) {
  await get(id);
  await Product.upsertReview(id, userId, review);
}
