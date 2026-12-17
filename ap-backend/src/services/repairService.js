import { withTransaction } from '../config/database.js';
import { REPAIR_TRANSITIONS, REPAIR_STATUS_TO_TIMELINE } from '../config/constants.js';
import * as Repair from '../models/RepairRequest.js';
import * as RepairService from '../models/RepairService.js';
import * as ServiceCenter from '../models/ServiceCenter.js';
import * as Warranty from '../models/Warranty.js';
import * as User from '../models/User.js';
import { EncryptionService } from './encryptionService.js';
import * as paymentService from './paymentService.js';
import {
  AppError,
  badRequest,
  conflict,
  forbidden,
  notFound,
  buildPagination,
} from '../utils/errors.js';

const isPrivileged = (user) => user.role === 'admin' || user.role === 'staff';
const PRIVACY_ROLE = { admin: 'admin', technician: 'technician', staff: 'customer_service' };

const SERVICE_STATUS_FOR_REPAIR = {
  accepted: 'scheduled',
  in_progress: 'in-service',
  completed: 'completed',
  rejected: 'cancelled',
};

async function resolveAccess(user, repairId, conn) {
  const repair = await Repair.findById(repairId, conn);
  if (!repair) throw notFound('Repair request not found');
  const isOwner = repair.user_id === user.id;
  const isTechnician =
    user.role === 'technician' &&
    (await RepairService.isAssignedTechnician(repairId, user.id, conn));
  if (!isOwner && !isPrivileged(user) && !isTechnician) throw forbidden();
  return { repair, isOwner, isTechnician };
}

function logAccess(user, repair, action, fields, context, conn) {
  // Customers only touch their own data, so only staff-side access is audited
  if (user.role === 'customer') return Promise.resolve();
  return Repair.logPrivacyAccess(
    {
      repairId: repair.id,
      userId: repair.user_id,
      action,
      accessedBy: user.id,
      role: PRIVACY_ROLE[user.role] || 'customer_service',
      fields,
      ip: context?.ip,
      userAgent: context?.userAgent,
    },
    conn
  );
}

async function readContact(repairId, conn) {
  const raw = await Repair.findRaw(repairId, conn);
  return raw?.encrypted_data ? EncryptionService.decryptObject(raw.encrypted_data) : null;
}

export async function get(user, repairId, context) {
  const { repair } = await resolveAccess(user, repairId);
  const service = await RepairService.findLatest(repairId);
  const contact = await readContact(repairId);
  if (contact) {
    await logAccess(user, repair, 'decrypt', Object.keys(contact), context);
  }
  return {
    ...repair,
    contact_phone: contact?.phone ?? null,
    contact,
    service,
    technician_name: service?.technician_name ?? null,
  };
}

export async function list(user, query, paging) {
  const filters = { status: query.status, repairType: query.repairType };
  if (user.role === 'customer') filters.userId = user.id;
  if (user.role === 'technician') filters.technicianId = user.id;
  const { rows, total } = await Repair.list(filters, paging);
  return { rows, pagination: buildPagination(paging, total) };
}

export async function listPending(paging) {
  const { rows, total } = await Repair.list({ status: 'pending' }, paging);
  return { rows, pagination: buildPagination(paging, total) };
}

export const stats = () => Repair.stats();
export const eligibleItems = (userId) => Repair.listEligibleItems(userId);

async function resolveOrderAndWarranty(customerId, input, conn) {
  const warrantyCandidate = input.warrantyId || input.orderOrWarrantyId;
  if (warrantyCandidate) {
    const warranty = await Warranty.findById(warrantyCandidate, conn);
    if (warranty && warranty.user_id === customerId && warranty.product_id === input.productId) {
      return { orderId: warranty.order_id, warrantyId: warranty.id };
    }
    if (input.warrantyId) throw badRequest('Warranty does not belong to this customer and product');
  }
  const orderId = input.orderId || input.orderOrWarrantyId;
  const item = await Repair.findOrderItem(orderId, input.productId, conn);
  if (!item || item.user_id !== customerId)
    throw badRequest('The product was not found in the customer order');
  return { orderId, warrantyId: null };
}

function assertPrivacyConsent(input) {
  if (!input.privacyConsent || !input.shareInfoWithCenter) {
    throw new AppError(
      400,
      'PRIVACY_CONSENT_REQUIRED',
      'Explicit privacy consent is required to share data with a service center'
    );
  }
}

export async function create(user, input, context) {
  let customerId = user.id;
  if (input.customerId && input.customerId !== user.id) {
    if (!isPrivileged(user)) throw forbidden();
    customerId = input.customerId;
  }
  if (!['customer', 'staff', 'admin'].includes(user.role)) throw forbidden();

  const customer = await User.findById(customerId);
  if (!customer || customer.role !== 'customer') throw badRequest('Customer not found');

  if (input.serviceCenterId) {
    assertPrivacyConsent(input);
    if (!(await ServiceCenter.findById(input.serviceCenterId)))
      throw badRequest('Service center not found');
  }

  const repairId = await withTransaction(async (conn) => {
    const { orderId, warrantyId } = await resolveOrderAndWarranty(customerId, input, conn);
    const encryptedData = EncryptionService.encryptObject({
      phone: input.contactPhone,
      address: input.contactAddress || null,
      fullName: customer.full_name,
      email: customer.email,
    });

    const id = await Repair.insert(
      { ...input, userId: customerId, orderId, warrantyId, encryptedData },
      conn
    );
    await Repair.addTimeline(
      id,
      { statusChange: 'submitted', description: 'Repair request received', updatedBy: user.id },
      conn
    );
    await logAccess(
      user,
      { id, user_id: customerId },
      'encrypt',
      ['phone', 'address', 'fullName', 'email'],
      context,
      conn
    );

    if (input.serviceCenterId) {
      await RepairService.insert(
        id,
        { serviceCenterId: input.serviceCenterId, serviceType: 'standard' },
        conn
      );
      await logAccess(
        user,
        { id, user_id: customerId },
        'share',
        ['product', 'issue'],
        context,
        conn
      );
    }
    return id;
  });

  return get(user, repairId, context);
}

export async function update(user, repairId, changes) {
  const { repair, isOwner } = await resolveAccess(user, repairId);
  if (user.role === 'technician') throw forbidden();
  if (isOwner && !isPrivileged(user) && repair.status !== 'pending') {
    throw badRequest('Only pending repair requests can be edited');
  }
  await Repair.update(repairId, changes);
  return Repair.findById(repairId);
}

// Staff update: may also change contact info, which is re-encrypted
export async function updateDetails(user, repairId, changes, context) {
  const { repair } = await resolveAccess(user, repairId);
  const { contactPhone, contactAddress, ...fields } = changes;
  await withTransaction(async (conn) => {
    const updates = { ...fields };
    if (contactPhone !== undefined || contactAddress !== undefined) {
      const contact = (await readContact(repairId, conn)) || {};
      if (contactPhone !== undefined) contact.phone = contactPhone;
      if (contactAddress !== undefined) contact.address = contactAddress;
      updates.encryptedData = EncryptionService.encryptObject(contact);
      await logAccess(user, repair, 'encrypt', ['phone', 'address'], context, conn);
    }
    await Repair.update(repairId, updates, conn);
  });
  return Repair.findById(repairId);
}

export async function cancel(user, repairId) {
  const { repair } = await resolveAccess(user, repairId);
  if (user.role === 'technician') throw forbidden();
  if (!['pending', 'accepted', 'in_progress'].includes(repair.status)) {
    throw badRequest(`A repair that is ${repair.status} cannot be cancelled`);
  }
  await withTransaction(async (conn) => {
    await Repair.update(repairId, { status: 'rejected' }, conn);
    await Repair.addTimeline(
      repairId,
      { statusChange: 'cancelled', description: 'Repair request cancelled', updatedBy: user.id },
      conn
    );
    const service = await RepairService.findActive(repairId, conn);
    if (service) await RepairService.update(service.id, { status: 'cancelled' }, conn);
  });
}

export async function getTimeline(user, repairId) {
  await resolveAccess(user, repairId);
  return Repair.listTimeline(repairId);
}

export async function addTimeline(user, repairId, entry) {
  if (user.role !== 'admin' && user.role !== 'technician') throw forbidden();
  await resolveAccess(user, repairId);
  await Repair.addTimeline(repairId, { ...entry, updatedBy: user.id });
  return Repair.listTimeline(repairId);
}

export async function changeStatus(user, repairId, { status, notes, estimatedCompletionDate }) {
  if (user.role !== 'admin' && user.role !== 'technician') throw forbidden();
  const { repair } = await resolveAccess(user, repairId);
  if (user.role === 'technician' && !['in_progress', 'completed'].includes(status))
    throw forbidden();
  if (!REPAIR_TRANSITIONS[repair.status].includes(status)) {
    throw badRequest(`Cannot change status from ${repair.status} to ${status}`);
  }
  if (status === 'completed' && (repair.repair_cost === null || repair.repair_cost === undefined)) {
    throw badRequest('Set the repair cost before completing the repair');
  }

  await withTransaction(async (conn) => {
    const changes = { status };
    if (estimatedCompletionDate !== undefined)
      changes.estimatedCompletionDate = estimatedCompletionDate;
    if (status === 'completed') changes.actualCompletionDate = new Date();
    await Repair.update(repairId, changes, conn);
    await Repair.addTimeline(
      repairId,
      { statusChange: REPAIR_STATUS_TO_TIMELINE[status], description: notes, updatedBy: user.id },
      conn
    );
    const service = await RepairService.findActive(repairId, conn);
    if (service)
      await RepairService.update(service.id, { status: SERVICE_STATUS_FOR_REPAIR[status] }, conn);
  });
  return Repair.findById(repairId);
}

export async function setCost(user, repairId, cost) {
  const { repair } = await resolveAccess(user, repairId);
  if (user.role !== 'admin') throw forbidden();
  if (repair.payment_status === 'paid') throw conflict('The repair has already been paid');
  await Repair.update(repairId, { repairCost: cost });
  return Repair.findById(repairId);
}

export const pay = (user, repairId, method) => paymentService.process(user, { repairId, method });

export async function rate(user, repairId, { rating, comment }) {
  const { repair, isOwner } = await resolveAccess(user, repairId);
  if (!isOwner) throw forbidden();
  if (repair.status !== 'completed') throw badRequest('Only completed repairs can be rated');
  if (!repair.service_center_id) throw badRequest('Self-repairs have no service to rate');
  try {
    await ServiceCenter.addReview({
      centerId: repair.service_center_id,
      userId: user.id,
      repairId,
      rating,
      comment,
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') throw conflict('This repair has already been rated');
    throw error;
  }
}

async function attachServiceCenter(user, repair, data, context) {
  const center = await ServiceCenter.findById(data.serviceCenterId);
  if (!center) throw badRequest('Service center not found');
  if (['completed', 'rejected'].includes(repair.status)) {
    throw badRequest(`A repair that is ${repair.status} cannot be sent to a service center`);
  }

  await withTransaction(async (conn) => {
    await Repair.update(repair.id, { serviceCenterId: data.serviceCenterId }, conn);
    const active = await RepairService.findActive(repair.id, conn);
    if (active) {
      // Moving to another center resets the technician because they belong to the previous one
      await RepairService.update(
        active.id,
        {
          serviceCenterId: data.serviceCenterId,
          ...(data.serviceType ? { serviceType: data.serviceType } : {}),
          ...(active.service_center_id !== data.serviceCenterId ? { technicianId: null } : {}),
          ...(data.notes ? { notes: data.notes } : {}),
        },
        conn
      );
    } else {
      await RepairService.insert(repair.id, data, conn);
    }
    await Repair.addTimeline(
      repair.id,
      {
        statusChange: 'reviewed',
        description: `Sent to service center ${center.name}`,
        updatedBy: user.id,
      },
      conn
    );
    await logAccess(user, repair, 'share', ['product', 'issue'], context, conn);
  });
}

export async function assignServiceCenter(user, repairId, data, context) {
  const { repair } = await resolveAccess(user, repairId);
  await attachServiceCenter(user, repair, data, context);
  return get(user, repairId, context);
}

export async function hireService(user, repairId, data, context) {
  const { repair } = await resolveAccess(user, repairId);
  if (user.role === 'technician') throw forbidden();
  await attachServiceCenter(user, repair, data, context);
  return RepairService.findLatest(repairId);
}

export async function assignTechnician(user, repairId, technicianId, context) {
  const { repair } = await resolveAccess(user, repairId);
  const technician = await User.findById(technicianId);
  if (!technician || technician.role !== 'technician' || !technician.is_active) {
    throw badRequest('Technician not found');
  }
  const service = await RepairService.findActive(repairId);
  if (!service) throw badRequest('Assign the repair to a service center first');

  await withTransaction(async (conn) => {
    await RepairService.update(service.id, { technicianId }, conn);
    await Repair.addTimeline(
      repairId,
      { statusChange: 'reviewed', description: 'Technician assigned', updatedBy: user.id },
      conn
    );
    await logAccess(user, repair, 'share', ['phone', 'address', 'fullName'], context, conn);
  });
  return RepairService.findLatest(repairId);
}

export async function getServiceStatus(user, repairId) {
  await resolveAccess(user, repairId);
  const service = await RepairService.findLatest(repairId);
  if (!service) throw notFound('No service has been hired for this repair');
  return service;
}

export async function updateServiceStatus(user, repairId, data) {
  if (user.role !== 'admin' && user.role !== 'technician') throw forbidden();
  await resolveAccess(user, repairId);
  const service = await RepairService.findActive(repairId);
  if (!service) throw notFound('No active service for this repair');
  await RepairService.update(service.id, data);
  return RepairService.findLatest(repairId);
}

export async function cancelService(user, repairId) {
  const { repair } = await resolveAccess(user, repairId);
  if (user.role === 'technician') throw forbidden();
  const service = await RepairService.findActive(repairId);
  if (!service) throw notFound('No active service for this repair');
  if (repair.status === 'in_progress')
    throw badRequest('Service cannot be cancelled while the repair is in progress');
  await withTransaction(async (conn) => {
    await RepairService.update(service.id, { status: 'cancelled' }, conn);
    await Repair.update(repairId, { serviceCenterId: null }, conn);
  });
}
