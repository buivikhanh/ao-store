import { executeQuery } from '../config/database.js';
import * as User from '../models/User.js';
import { hashPassword } from '../utils/passwordHash.js';
import { badRequest, conflict, notFound, buildPagination } from '../utils/errors.js';

const RANGE_DAYS = { week: 7, month: 30, year: 365 };
const MONTH_LABELS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

const pct = (current, previous) =>
  previous === 0 ? (current > 0 ? 100 : 0) : Math.round(((current - previous) / previous) * 100);

// Table, column and expression arguments below are internal constants, never user input.
async function periodTotals(
  { table, rowValue, dateColumn, where = '1=1', whereParams = [] },
  days
) {
  const [row] = await executeQuery(
    `SELECT COALESCE(SUM(CASE WHEN ${dateColumn} >= NOW() - INTERVAL ? DAY THEN ${rowValue} ELSE 0 END), 0) AS current_total,
            COALESCE(SUM(CASE WHEN ${dateColumn} < NOW() - INTERVAL ? DAY THEN ${rowValue} ELSE 0 END), 0) AS previous_total
     FROM ${table} r WHERE ${where} AND ${dateColumn} >= NOW() - INTERVAL ? DAY`,
    [days, days, ...whereParams, days * 2]
  );
  const current = Number(row.current_total);
  const previous = Number(row.previous_total);
  return { current, previous, change: pct(current, previous) };
}

async function bucketed(
  { table, rowValue, dateColumn, where = '1=1', whereParams = [] },
  format,
  since
) {
  const rows = await executeQuery(
    `SELECT DATE_FORMAT(${dateColumn}, '${format}') AS bucket, COALESCE(SUM(${rowValue}), 0) AS value
     FROM ${table} r WHERE ${where} AND ${dateColumn} >= ${since} GROUP BY bucket`,
    whereParams
  );
  return new Map(rows.map((row) => [row.bucket, Number(row.value)]));
}

const pad = (value) => String(value).padStart(2, '0');

function lastMonths(count = 12) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (count - 1 - index), 1);
    return {
      key: `${date.getFullYear()}-${pad(date.getMonth() + 1)}`,
      label: MONTH_LABELS[date.getMonth()],
    };
  });
}

function lastDays(count = 7) {
  const now = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (count - 1 - index));
    return {
      key: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
      label: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`,
    };
  });
}

const monthlySeries = async (source) => {
  const map = await bucketed(source, '%Y-%m', "DATE_FORMAT(NOW() - INTERVAL 11 MONTH, '%Y-%m-01')");
  return lastMonths().map(({ key }) => map.get(key) || 0);
};

const dailySeries = async (source) => {
  const map = await bucketed(source, '%Y-%m-%d', 'CURDATE() - INTERVAL 6 DAY');
  return lastDays().map(({ key }) => map.get(key) || 0);
};

const SOURCES = {
  paidOrders: {
    table: 'orders',
    rowValue: 'r.total',
    dateColumn: 'r.created_at',
    where: "r.payment_status = 'paid'",
  },
  repairPayments: {
    table: 'payments',
    rowValue: 'r.amount',
    dateColumn: 'r.created_at',
    where: "r.repair_id IS NOT NULL AND r.status = 'paid'",
  },
  orders: {
    table: 'orders',
    rowValue: '1',
    dateColumn: 'r.created_at',
    where: "r.status <> 'cancelled'",
  },
  customers: {
    table: 'users',
    rowValue: '1',
    dateColumn: 'r.created_at',
    where: "r.role = 'customer'",
  },
};

// Technicians only see repairs assigned to them; staff and admins see all
function repairSource(user, { dateColumn, extraWhere }) {
  const where = [extraWhere].filter(Boolean);
  const whereParams = [];
  if (user.role === 'technician') {
    where.push(
      "EXISTS (SELECT 1 FROM repair_services rs WHERE rs.repair_id = r.id AND rs.technician_id = ? AND rs.status <> 'cancelled')"
    );
    whereParams.push(user.id);
  }
  return {
    table: 'repair_requests',
    rowValue: '1',
    dateColumn,
    where: where.length ? where.join(' AND ') : '1=1',
    whereParams,
  };
}

async function currentRepairCount(user, statuses) {
  const params = [statuses];
  let scope = '';
  if (user.role === 'technician') {
    scope =
      " AND EXISTS (SELECT 1 FROM repair_services rs WHERE rs.repair_id = r.id AND rs.technician_id = ? AND rs.status <> 'cancelled')";
    params.push(user.id);
  }
  const [{ total }] = await executeQuery(
    `SELECT COUNT(*) AS total FROM repair_requests r WHERE r.status IN (?)${scope}`,
    params
  );
  return total;
}

async function adminDashboard(days) {
  const [orderRevenue, repairRevenue, orders, customers, newRepairs] = await Promise.all([
    periodTotals(SOURCES.paidOrders, days),
    periodTotals(SOURCES.repairPayments, days),
    periodTotals(SOURCES.orders, days),
    periodTotals(SOURCES.customers, days),
    periodTotals({ table: 'repair_requests', rowValue: '1', dateColumn: 'r.created_at' }, days),
  ]);
  const pending = await currentRepairCount({ role: 'admin' }, ['pending']);

  const revenueCurrent = orderRevenue.current + repairRevenue.current;
  const revenuePrevious = orderRevenue.previous + repairRevenue.previous;
  const repairsSource = { table: 'repair_requests', rowValue: '1', dateColumn: 'r.created_at' };

  const [monthlyOrders, monthlyRepairs, dailyOrders, dailyRepairs] = await Promise.all([
    monthlySeries(SOURCES.paidOrders),
    monthlySeries(SOURCES.repairPayments),
    dailySeries(SOURCES.orders),
    dailySeries(repairsSource),
  ]);

  return {
    kpis: [
      {
        key: 'revenue',
        label: 'Doanh thu',
        value: revenueCurrent,
        format: 'currency',
        change: pct(revenueCurrent, revenuePrevious),
      },
      {
        key: 'orders',
        label: 'Đơn hàng',
        value: orders.current,
        format: 'number',
        change: orders.change,
      },
      {
        key: 'customers',
        label: 'Khách hàng mới',
        value: customers.current,
        format: 'number',
        change: customers.change,
      },
      {
        key: 'repairs',
        label: 'Yêu cầu sửa chữa',
        value: newRepairs.current,
        format: 'number',
        change: newRepairs.change,
      },
      {
        key: 'pending',
        label: 'Sửa chữa chờ xử lý',
        value: pending,
        format: 'number',
        change: null,
      },
    ],
    highlight: {
      title: 'Doanh thu 12 tháng',
      format: 'currency',
      labels: lastMonths().map((month) => month.label),
      series: [
        { name: 'Đơn hàng', color: '#4f46e5', data: monthlyOrders },
        { name: 'Sửa chữa', color: '#16a34a', data: monthlyRepairs },
      ],
    },
    bars: {
      title: 'Đơn hàng',
      value: orders.current,
      labels: lastDays().map((d) => d.label),
      data: dailyOrders,
    },
    line: {
      title: 'Sửa chữa',
      value: newRepairs.current,
      labels: lastDays().map((d) => d.label),
      data: dailyRepairs,
    },
    donut: {
      title: 'Doanh thu',
      subtitle: 'Trong kỳ',
      value: revenueCurrent,
      format: 'currency',
      percent: revenueCurrent ? Math.round((orderRevenue.current / revenueCurrent) * 100) : 0,
      label: 'Đơn hàng',
      note: `${revenueCurrent >= revenuePrevious ? 'Tăng' : 'Giảm'} ${Math.abs(pct(revenueCurrent, revenuePrevious))}% so với kỳ trước`,
    },
  };
}

async function repairDashboard(user, days) {
  const created = repairSource(user, { dateColumn: 'r.created_at' });
  const completed = repairSource(user, {
    dateColumn: 'r.actual_completion_date',
    extraWhere: "r.status = 'completed'",
  });

  const [newRepairs, doneRepairs] = await Promise.all([
    periodTotals(created, days),
    periodTotals(completed, days),
  ]);
  const [pending, active] = await Promise.all([
    currentRepairCount(user, ['pending']),
    currentRepairCount(user, ['accepted', 'in_progress']),
  ]);
  const [monthlyCreated, monthlyDone, dailyCreated, dailyDone] = await Promise.all([
    monthlySeries(created),
    monthlySeries(completed),
    dailySeries(created),
    dailySeries(completed),
  ]);

  const [{ total, done }] = await executeQuery(
    `SELECT COUNT(*) AS total, COALESCE(SUM(r.status = 'completed'), 0) AS done
     FROM repair_requests r WHERE r.created_at >= NOW() - INTERVAL ? DAY
     ${user.role === 'technician' ? "AND EXISTS (SELECT 1 FROM repair_services rs WHERE rs.repair_id = r.id AND rs.technician_id = ? AND rs.status <> 'cancelled')" : ''}`,
    user.role === 'technician' ? [days, user.id] : [days]
  );

  return {
    kpis: [
      {
        key: 'new',
        label: 'Yêu cầu mới',
        value: newRepairs.current,
        format: 'number',
        change: newRepairs.change,
      },
      { key: 'pending', label: 'Chờ xử lý', value: pending, format: 'number', change: null },
      { key: 'active', label: 'Đang sửa chữa', value: active, format: 'number', change: null },
      {
        key: 'completed',
        label: 'Hoàn thành',
        value: doneRepairs.current,
        format: 'number',
        change: doneRepairs.change,
      },
    ],
    highlight: {
      title: 'Sửa chữa 12 tháng',
      format: 'number',
      labels: lastMonths().map((month) => month.label),
      series: [
        { name: 'Yêu cầu mới', color: '#4f46e5', data: monthlyCreated },
        { name: 'Hoàn thành', color: '#16a34a', data: monthlyDone },
      ],
    },
    bars: {
      title: 'Yêu cầu mới',
      value: newRepairs.current,
      labels: lastDays().map((d) => d.label),
      data: dailyCreated,
    },
    line: {
      title: 'Hoàn thành',
      value: doneRepairs.current,
      labels: lastDays().map((d) => d.label),
      data: dailyDone,
    },
    donut: {
      title: 'Tỷ lệ hoàn thành',
      subtitle: 'Trong kỳ',
      value: Number(done),
      format: 'number',
      percent: total ? Math.round((Number(done) / total) * 100) : 0,
      label: 'Hoàn thành',
      note: `${Number(done)}/${total} yêu cầu tạo trong kỳ đã hoàn thành`,
    },
  };
}

export async function dashboard(user, range = 'month') {
  const days = RANGE_DAYS[range] || RANGE_DAYS.month;
  const data =
    user.role === 'admin' ? await adminDashboard(days) : await repairDashboard(user, days);
  return { role: user.role, range, ...data };
}

// Account management (admin)
export async function listUsers(query, paging) {
  const { rows, total } = await User.listForAdmin(query, paging);
  return { rows: rows.map(User.serializeUser), pagination: buildPagination(paging, total) };
}

export async function createUser({ email, password, fullName, phone, role }) {
  if (await User.findByEmail(email)) throw conflict('Email is already registered');
  const user = await User.create({
    email,
    passwordHash: await hashPassword(password),
    fullName,
    phone,
    role,
  });
  await User.markEmailVerified(user.id);
  return User.serializeUser(await User.findById(user.id));
}

async function assertNotLastAdmin(target) {
  if (target.role === 'admin' && target.is_active && (await User.countActiveAdmins()) <= 1) {
    throw badRequest('At least one active admin account is required');
  }
}

export async function updateUser(actor, id, changes) {
  const target = await User.findById(id);
  if (!target) throw notFound('User not found');

  const demotes = changes.role !== undefined && changes.role !== target.role;
  const deactivates = changes.isActive === false && target.is_active;
  if (target.id === actor.id && (demotes || deactivates)) {
    throw badRequest('You cannot change your own role or deactivate your own account');
  }
  if (demotes || deactivates) await assertNotLastAdmin(target);

  const updated = await User.adminUpdate(id, changes);
  // A deactivated account loses every active session immediately
  if (deactivates) await User.revokeOtherSessions(id, null);
  return User.serializeUser(updated);
}

export const deactivateUser = (actor, id) => updateUser(actor, id, { isActive: false });
