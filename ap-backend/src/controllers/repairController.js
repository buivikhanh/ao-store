import * as repairService from '../services/repairService.js';
import { asyncHandler, sendSuccess, parsePagination } from '../utils/errors.js';

const context = (req) => ({ ip: req.ip, userAgent: req.get('user-agent') });

export const list = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.validatedQuery);
  const { rows, pagination } = await repairService.list(req.user, req.validatedQuery, paging);
  sendSuccess(res, rows, { pagination });
});

export const listPending = asyncHandler(async (req, res) => {
  const paging = parsePagination(req.query);
  const { rows, pagination } = await repairService.listPending(paging);
  sendSuccess(res, rows, { pagination });
});

export const stats = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.stats());
});

export const eligibleItems = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.eligibleItems(req.user.id));
});

export const create = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.create(req.user, req.body, context(req)), {
    status: 201,
    message: 'Repair request created',
  });
});

export const get = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.get(req.user, req.params.id, context(req)));
});

export const update = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.update(req.user, req.params.id, req.body), {
    message: 'Repair updated',
  });
});

export const updateDetails = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await repairService.updateDetails(req.user, req.params.id, req.body, context(req)),
    {
      message: 'Repair details updated',
    }
  );
});

export const cancel = asyncHandler(async (req, res) => {
  await repairService.cancel(req.user, req.params.id);
  sendSuccess(res, null, { message: 'Repair request cancelled' });
});

export const getTimeline = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.getTimeline(req.user, req.params.id));
});

export const addTimeline = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.addTimeline(req.user, req.params.id, req.body), {
    status: 201,
  });
});

export const changeStatus = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.changeStatus(req.user, req.params.id, req.body), {
    message: 'Repair status updated',
  });
});

export const setCost = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.setCost(req.user, req.params.id, req.body.cost), {
    message: 'Repair cost updated',
  });
});

export const pay = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.pay(req.user, req.params.id, req.body.method), {
    status: 201,
    message: 'Payment recorded',
  });
});

export const rate = asyncHandler(async (req, res) => {
  await repairService.rate(req.user, req.params.id, req.body);
  sendSuccess(res, null, { status: 201, message: 'Thank you for your feedback' });
});

export const assign = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await repairService.assignServiceCenter(req.user, req.params.id, req.body, context(req)),
    {
      message: 'Repair assigned to service center',
    }
  );
});

export const assignTechnician = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await repairService.assignTechnician(
      req.user,
      req.params.id,
      req.body.technicianId,
      context(req)
    ),
    { message: 'Technician assigned' }
  );
});

export const hireService = asyncHandler(async (req, res) => {
  sendSuccess(
    res,
    await repairService.hireService(req.user, req.params.id, req.body, context(req)),
    {
      status: 201,
      message: 'Service hired successfully',
    }
  );
});

export const getServiceStatus = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.getServiceStatus(req.user, req.params.id));
});

export const updateServiceStatus = asyncHandler(async (req, res) => {
  sendSuccess(res, await repairService.updateServiceStatus(req.user, req.params.id, req.body), {
    message: 'Service status updated',
  });
});

export const cancelService = asyncHandler(async (req, res) => {
  await repairService.cancelService(req.user, req.params.id);
  sendSuccess(res, null, { message: 'Service cancelled' });
});
