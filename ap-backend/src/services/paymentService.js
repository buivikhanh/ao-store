import { withTransaction } from '../config/database.js';
import { SHIPPING } from '../config/constants.js';
import * as Order from '../models/Order.js';
import * as Payment from '../models/Payment.js';
import * as Promo from '../models/Promo.js';
import * as Repair from '../models/RepairRequest.js';
import { calculatePromoDiscount, calculateShipping } from './orderService.js';
import { badRequest, conflict, forbidden, notFound } from '../utils/errors.js';

export const shippingMethods = () => SHIPPING.METHODS;

export function estimateShipping({ method, subtotal }) {
  return {
    method,
    cost: calculateShipping(method, subtotal),
    free_shipping_threshold: SHIPPING.FREE_THRESHOLD,
  };
}

export async function validatePromo(code, subtotal) {
  const promo = await Promo.findByCode(code);
  const discount = calculatePromoDiscount(promo, subtotal);
  return { code: promo.code, description: promo.description, discount };
}

// Card and e-wallet payments are confirmed immediately because no external payment
// gateway is integrated. COD and bank transfer stay pending until an admin confirms them.
const AUTO_CONFIRMED_METHODS = ['card', 'e_wallet'];
const paymentStatusFor = (method) => (AUTO_CONFIRMED_METHODS.includes(method) ? 'paid' : 'pending');

export async function process(user, { orderId, repairId, method }) {
  return withTransaction(async (conn) => {
    if (orderId) {
      const order = await Order.findById(orderId, conn, true);
      if (!order) throw notFound('Order not found');
      if (order.user_id !== user.id) throw forbidden();
      if (order.status === 'cancelled') throw badRequest('Cannot pay for a cancelled order');
      if (order.payment_status === 'paid' || (await Payment.findActiveForOrder(orderId, conn))) {
        throw conflict('This order already has a payment');
      }

      const status = paymentStatusFor(method);
      const payment = await Payment.create(
        { userId: user.id, orderId, amount: order.total, method, status },
        conn
      );
      await Order.update(
        orderId,
        {
          paymentStatus: status === 'paid' ? 'paid' : 'pending',
          ...(status === 'paid' && order.status === 'pending' ? { status: 'processing' } : {}),
        },
        conn
      );
      return payment;
    }

    const repair = await Repair.findRaw(repairId, conn, true);
    if (!repair) throw notFound('Repair request not found');
    if (repair.user_id !== user.id) throw forbidden();
    if (repair.status !== 'completed' || !repair.repair_cost) {
      throw badRequest('Repair must be completed and have a cost before payment');
    }
    if (await Payment.findPaidForRepair(repairId, conn))
      throw conflict('This repair already has a payment');
    return Payment.create(
      {
        userId: user.id,
        repairId,
        amount: repair.repair_cost,
        method,
        status: paymentStatusFor(method),
      },
      conn
    );
  });
}
