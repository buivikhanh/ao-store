import * as ServiceCenter from '../models/ServiceCenter.js';
import { forbidden, notFound, buildPagination } from '../utils/errors.js';

export async function list(query, paging, includeInactive) {
  const { rows, total } = await ServiceCenter.list(query, paging, includeInactive);
  return { rows, pagination: buildPagination(paging, total) };
}

export async function near(query, paging) {
  const latitude = query.latitude ?? query.lat;
  const longitude = query.longitude ?? query.lng;
  return ServiceCenter.listNear(latitude, longitude, query.radius, paging);
}

export async function get(id, includeInactive) {
  const center = await ServiceCenter.findById(id, includeInactive);
  if (!center) throw notFound('Service center not found');
  return center;
}

export const create = (data) => ServiceCenter.create(data);

export async function update(id, data) {
  await get(id, true);
  return ServiceCenter.update(id, data);
}

export async function remove(id) {
  await get(id, true);
  await ServiceCenter.deactivate(id);
}

export async function listReviews(id, paging) {
  await get(id);
  const { rows, total } = await ServiceCenter.listReviews(id, paging);
  return { rows, pagination: buildPagination(paging, total) };
}

// Stand-alone reviews are limited to customers who had a repair completed at this center
// (reviews tied to one repair go through PUT /repairs/:id/rate)
export async function addReview(id, userId, { rating, comment }) {
  await get(id);
  if (!(await ServiceCenter.hasCompletedRepair(id, userId))) {
    throw forbidden('Only customers with a completed repair at this center can review it');
  }
  await ServiceCenter.addReview({ centerId: id, userId, rating, comment });
}
