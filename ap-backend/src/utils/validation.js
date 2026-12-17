import Joi from 'joi';
import { PAYMENT_METHODS, REPAIR_SERVICE_TYPES } from '../config/constants.js';

const id = Joi.number().integer().positive();
const email = Joi.string().trim().lowercase().email().max(255);
const password = Joi.string().min(8).max(72);
const phone = Joi.string()
  .trim()
  .pattern(/^[0-9+\-\s()]{8,20}$/)
  .messages({
    'string.pattern.base': 'Phone number is not valid',
  });
const page = Joi.number().integer().min(1);
const limit = Joi.number().integer().min(1).max(100);

export const authSchemas = {
  register: Joi.object({
    email: email.required(),
    password: password.required(),
    fullName: Joi.string().trim().min(2).max(255).required(),
    phone: phone.allow('', null),
  }),
  login: Joi.object({ email: email.required(), password: Joi.string().max(72).required() }),
  verifyEmail: Joi.object({ token: Joi.string().required() }),
  forgotPassword: Joi.object({ email: email.required() }),
  resetPassword: Joi.object({ token: Joi.string().required(), newPassword: password.required() }),
  checkEmail: Joi.object({ email: email.required() }),
};

export const userSchemas = {
  updateProfile: Joi.object({
    fullName: Joi.string().trim().min(2).max(255),
    phone: phone.allow('', null),
    avatarUrl: Joi.string().uri().max(255).allow('', null),
    dateOfBirth: Joi.date().iso().max('now').allow(null),
    gender: Joi.string().valid('male', 'female', 'other').allow(null),
  }).min(1),
  address: Joi.object({
    fullName: Joi.string().trim().min(2).max(255).required(),
    phone: phone.required(),
    address: Joi.string().trim().min(5).max(500).required(),
    city: Joi.string().trim().max(100).required(),
    province: Joi.string().trim().max(100).required(),
    postalCode: Joi.string().trim().max(20).allow('', null),
    isDefault: Joi.boolean(),
  }),
  paymentMethod: Joi.object({
    type: Joi.string().valid('card', 'bank_transfer', 'e_wallet').required(),
    provider: Joi.string().trim().max(50).allow('', null),
    holderName: Joi.string().trim().max(255).allow('', null),
    cardNumber: Joi.string().pattern(/^[0-9 ]{12,23}$/),
    expiryMonth: Joi.number().integer().min(1).max(12),
    expiryYear: Joi.number().integer().min(2000).max(2100),
    isDefault: Joi.boolean(),
  }),
  changePassword: Joi.object({
    currentPassword: Joi.string().max(72).required(),
    newPassword: password.required(),
  }),
};

export const productSchemas = {
  query: Joi.object({
    page,
    limit,
    search: Joi.string().trim().max(100).allow(''),
    category: Joi.alternatives(id, Joi.string().trim().max(255)),
    brand: Joi.alternatives(id, Joi.string().trim().max(255)),
    minPrice: Joi.number().min(0),
    maxPrice: Joi.number().min(0),
    rating: Joi.number().min(0).max(5),
    inStock: Joi.boolean(),
    status: Joi.string().valid('active', 'inactive', 'all'),
    featured: Joi.boolean(),
    sort: Joi.string().valid('popular', 'price_asc', 'price_desc', 'newest', 'rating'),
  }),
  create: Joi.object({
    sku: Joi.string().trim().max(100).required(),
    name: Joi.string().trim().max(255).required(),
    description: Joi.string().allow('', null),
    price: Joi.number().positive().max(99999999.99).required(),
    discountPrice: Joi.number().positive().allow(null),
    categoryId: id.required(),
    brandId: id.allow(null),
    stockQuantity: Joi.number().integer().min(0),
    images: Joi.array().items(Joi.string().uri()),
    specifications: Joi.object().unknown(true),
    warrantyMonths: Joi.number().integer().min(0).max(120),
    isActive: Joi.boolean(),
  }),
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    title: Joi.string().trim().max(255).allow('', null),
    comment: Joi.string().trim().max(2000).allow('', null),
  }),
};
productSchemas.update = productSchemas.create
  .fork(['sku', 'name', 'price', 'categoryId'], (field) => field.optional())
  .min(1);

export const cartSchemas = {
  add: Joi.object({
    productId: id.required(),
    quantity: Joi.number().integer().min(1).max(99).default(1),
  }),
  update: Joi.object({ quantity: Joi.number().integer().min(1).max(99).required() }),
  validate: Joi.object({
    items: Joi.array().items(
      Joi.object({
        productId: id.required(),
        quantity: Joi.number().integer().min(1).max(99).required(),
      })
    ),
  }),
};

const addressObject = Joi.object({
  fullName: Joi.string().trim().min(2).max(255).required(),
  email: email.allow('', null),
  phone: phone.required(),
  address: Joi.string().trim().min(5).max(500).required(),
  city: Joi.string().trim().max(100).required(),
  province: Joi.string().trim().max(100).required(),
  postalCode: Joi.string().trim().max(20).allow('', null),
});

export const orderSchemas = {
  query: Joi.object({
    page,
    limit,
    status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
  }),
  create: Joi.object({
    items: Joi.array().items(
      Joi.object({
        productId: id.required(),
        quantity: Joi.number().integer().min(1).max(99).required(),
      })
    ),
    shippingAddress: addressObject.required(),
    billingAddress: addressObject,
    shippingMethod: Joi.string().valid('standard', 'express').default('standard'),
    paymentMethod: Joi.string()
      .valid(...PAYMENT_METHODS)
      .default('cod'),
    promoCode: Joi.string().trim().max(50).allow('', null),
    notes: Joi.string().trim().max(1000).allow('', null),
  }),
  update: Joi.object({
    status: Joi.string().valid('pending', 'processing', 'shipped', 'delivered', 'cancelled'),
    paymentStatus: Joi.string().valid('pending', 'paid', 'failed'),
    trackingNumber: Joi.string().trim().max(100).allow('', null),
    notes: Joi.string().trim().max(1000).allow('', null),
  }).min(1),
};

export const paymentSchemas = {
  process: Joi.object({
    orderId: id,
    repairId: id,
    method: Joi.string()
      .valid(...PAYMENT_METHODS)
      .required(),
  }).xor('orderId', 'repairId'),
  promo: Joi.object({
    code: Joi.string().trim().max(50).required(),
    subtotal: Joi.number().min(0).default(0),
  }),
  shippingEstimate: Joi.object({
    method: Joi.string().valid('standard', 'express').default('standard'),
    subtotal: Joi.number().min(0).default(0),
  }),
};

const priority = Joi.string().valid('low', 'medium', 'high', 'urgent');

export const repairSchemas = {
  query: Joi.object({
    page,
    limit,
    status: Joi.string().valid('pending', 'accepted', 'in_progress', 'completed', 'rejected'),
    repairType: Joi.string().valid('self-repair', 'service-center'),
  }),
  create: Joi.object({
    productId: id.required(),
    orderId: id,
    warrantyId: id,
    orderOrWarrantyId: id,
    customerId: id,
    issueDescription: Joi.string().trim().min(10).max(5000).required(),
    issueCategory: Joi.string()
      .valid('hardware', 'software', 'damage', 'malfunction', 'other')
      .required(),
    images: Joi.array().items(Joi.string().uri()).max(10).default([]),
    priority: priority.default('medium'),
    contactPhone: phone.required(),
    contactAddress: Joi.string().trim().max(500).allow('', null),
    serviceCenterId: id.allow(null).default(null),
    privacyConsent: Joi.boolean(),
    shareInfoWithCenter: Joi.boolean(),
    preferredDate: Joi.date().iso().allow(null),
  }).or('orderId', 'warrantyId', 'orderOrWarrantyId'),
  update: Joi.object({
    issueDescription: Joi.string().trim().min(10).max(5000),
    issueCategory: Joi.string().valid('hardware', 'software', 'damage', 'malfunction', 'other'),
    images: Joi.array().items(Joi.string().uri()).max(10),
    priority,
  }).min(1),
  details: Joi.object({
    issueDescription: Joi.string().trim().min(10).max(5000),
    issueCategory: Joi.string().valid('hardware', 'software', 'damage', 'malfunction', 'other'),
    images: Joi.array().items(Joi.string().uri()).max(10),
    priority,
    repairNotes: Joi.string().trim().max(5000).allow('', null),
    contactPhone: phone,
    contactAddress: Joi.string().trim().max(500).allow('', null),
  }).min(1),
  status: Joi.object({
    status: Joi.string().valid('accepted', 'in_progress', 'completed', 'rejected').required(),
    notes: Joi.string().trim().max(2000).allow('', null),
    estimatedCompletionDate: Joi.date().iso().allow(null),
  }),
  cost: Joi.object({ cost: Joi.number().min(0).max(99999999.99).required() }),
  payment: Joi.object({
    method: Joi.string()
      .valid(...PAYMENT_METHODS)
      .required(),
  }),
  rate: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().max(2000).allow('', null),
  }),
  assign: Joi.object({
    serviceCenterId: id.required(),
    privacyConsent: Joi.boolean().valid(true).required().messages({
      'any.only': 'Privacy consent must be confirmed before sharing data with a service center',
    }),
  }),
  technician: Joi.object({ technicianId: id.required() }),
  timeline: Joi.object({
    statusChange: Joi.string()
      .valid(
        'submitted',
        'reviewed',
        'approved',
        'rejected',
        'in_progress',
        'waiting_parts',
        'testing',
        'completed',
        'delivered',
        'cancelled'
      )
      .required(),
    description: Joi.string().trim().max(2000).allow('', null),
    notes: Joi.string().trim().max(2000).allow('', null),
  }),
  hireService: Joi.object({
    serviceCenterId: id.required(),
    privacyConsent: Joi.boolean().valid(true).required().messages({
      'any.only': 'Privacy consent must be confirmed before sharing data with a service center',
    }),
    serviceType: Joi.string()
      .valid(...REPAIR_SERVICE_TYPES.filter((t) => t !== 'self-repair'))
      .default('standard'),
    pickupIncluded: Joi.boolean().default(false),
    deliveryIncluded: Joi.boolean().default(false),
    pickupAddress: Joi.string().trim().max(500).allow('', null),
    deliveryAddress: Joi.string().trim().max(500).allow('', null),
    pickupScheduledDate: Joi.date().iso().allow(null),
    deliveryScheduledDate: Joi.date().iso().allow(null),
    notes: Joi.string().trim().max(2000).allow('', null),
  }),
  serviceStatus: Joi.object({
    status: Joi.string()
      .valid('pending', 'scheduled', 'in-service', 'completed', 'cancelled')
      .required(),
    serviceCost: Joi.number().min(0).max(99999999.99),
    estimatedCompletion: Joi.date().iso().allow(null),
    notes: Joi.string().trim().max(2000).allow('', null),
  }),
};

export const warrantySchemas = {
  query: Joi.object({
    page,
    limit,
    status: Joi.string().valid('active', 'expired', 'claimed'),
  }),
  create: Joi.object({
    orderId: id.required(),
    productId: id.required(),
    userId: id,
    warrantyType: Joi.string().valid('standard', 'extended', 'premium').default('standard'),
    warrantyPeriod: Joi.number().integer().min(1).max(120),
    coverage: Joi.string().trim().max(2000).allow('', null),
  }),
  update: Joi.object({
    warrantyType: Joi.string().valid('standard', 'extended', 'premium'),
    status: Joi.string().valid('active', 'expired', 'claimed'),
    endDate: Joi.date().iso(),
    coverage: Joi.string().trim().max(2000).allow('', null),
  }).min(1),
  claim: Joi.object({ issueDescription: Joi.string().trim().min(10).max(5000).required() }),
};

export const serviceCenterSchemas = {
  query: Joi.object({
    page,
    limit,
    city: Joi.string().trim().max(100),
    province: Joi.string().trim().max(100),
    search: Joi.string().trim().max(100).allow(''),
    minRating: Joi.number().min(0).max(5),
    sort: Joi.string().valid('rating', 'name'),
  }),
  near: Joi.object({
    latitude: Joi.number().min(-90).max(90),
    longitude: Joi.number().min(-180).max(180),
    lat: Joi.number().min(-90).max(90),
    lng: Joi.number().min(-180).max(180),
    radius: Joi.number().positive().max(500).default(5),
  })
    .and('latitude', 'longitude')
    .and('lat', 'lng')
    .or('latitude', 'lat'),
  create: Joi.object({
    name: Joi.string().trim().max(255).required(),
    address: Joi.string().trim().max(500).required(),
    city: Joi.string().trim().max(100).required(),
    province: Joi.string().trim().max(100).required(),
    postalCode: Joi.string().trim().max(20).allow('', null),
    latitude: Joi.number().min(-90).max(90).allow(null),
    longitude: Joi.number().min(-180).max(180).allow(null),
    phone: phone.required(),
    email: email.allow('', null),
    openingHours: Joi.object().unknown(true),
    services: Joi.array().items(Joi.string().max(100)),
    managerId: id.allow(null),
    isActive: Joi.boolean(),
  }),
  review: Joi.object({
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().max(2000).allow('', null),
  }),
};
serviceCenterSchemas.update = serviceCenterSchemas.create
  .fork(['name', 'address', 'city', 'province', 'phone'], (field) => field.optional())
  .min(1);

export const idParam = Joi.object({ id: id.required() });

// Internal paths ("/products") or absolute http(s) links; blocks javascript: and protocol-relative URLs
const menuUrl = Joi.string()
  .trim()
  .max(500)
  .pattern(/^(\/(?!\/)|https?:\/\/)/)
  .allow('', null)
  .messages({ 'string.pattern.base': 'url must start with "/" or "http(s)://"' });

export const menuSchemas = {
  create: Joi.object({
    parentId: id.allow(null).default(null),
    label: Joi.string().trim().min(1).max(100).required(),
    url: menuUrl,
    isActive: Joi.boolean(),
  }),
  update: Joi.object({
    parentId: id.allow(null),
    label: Joi.string().trim().min(1).max(100),
    url: menuUrl,
    isActive: Joi.boolean(),
  }).min(1),
  move: Joi.object({ direction: Joi.string().valid('up', 'down').required() }),
};

const optionalUrl = Joi.string().uri().max(255).allow('', null);

export const catalogSchemas = {
  query: Joi.object({ status: Joi.string().valid('active', 'inactive', 'all') }),
  category: {
    create: Joi.object({
      name: Joi.string().trim().min(2).max(255).required(),
      slug: Joi.string()
        .trim()
        .lowercase()
        .max(255)
        .pattern(/^[a-z0-9]+(-[a-z0-9]+)*$/)
        .messages({
          'string.pattern.base': 'slug may only contain lowercase letters, digits and hyphens',
        }),
      description: Joi.string().trim().max(2000).allow('', null),
      imageUrl: optionalUrl,
      isActive: Joi.boolean(),
    }),
  },
  brand: {
    create: Joi.object({
      name: Joi.string().trim().min(1).max(255).required(),
      logoUrl: optionalUrl,
      website: optionalUrl,
      isActive: Joi.boolean(),
    }),
  },
};
catalogSchemas.category.update = catalogSchemas.category.create
  .fork(['name'], (field) => field.optional())
  .min(1);
catalogSchemas.brand.update = catalogSchemas.brand.create
  .fork(['name'], (field) => field.optional())
  .min(1);

export const adminSchemas = {
  dashboard: Joi.object({ range: Joi.string().valid('week', 'month', 'year').default('month') }),
  listUsers: Joi.object({
    page,
    limit,
    role: Joi.string().valid('customer', 'staff', 'admin', 'technician', 'staff-roles'),
    status: Joi.string().valid('active', 'inactive'),
    search: Joi.string().trim().max(100).allow(''),
  }),
  createUser: Joi.object({
    email: email.required(),
    password: password.required(),
    fullName: Joi.string().trim().min(2).max(255).required(),
    phone: phone.allow('', null),
    role: Joi.string().valid('staff', 'technician', 'admin').required(),
  }),
  updateUser: Joi.object({
    role: Joi.string().valid('customer', 'staff', 'admin', 'technician'),
    isActive: Joi.boolean(),
    fullName: Joi.string().trim().min(2).max(255),
    phone: phone.allow('', null),
  }).min(1),
};
