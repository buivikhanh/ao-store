import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import config from './config/env.js';
import { requestLogger } from './middleware/requestLogger.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import { categoryRoutes, brandRoutes } from './routes/catalogRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import userRoutes from './routes/userRoutes.js';
import repairRoutes from './routes/repairRoutes.js';
import warrantyRoutes from './routes/warrantyRoutes.js';
import serviceCenterRoutes from './routes/serviceCenterRoutes.js';
import repairServiceRoutes from './routes/repairServiceRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import menuRoutes from './routes/menuRoutes.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors(config.cors));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
if (config.env !== 'test') app.use(requestLogger);
app.use('/api', apiLimiter);

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/', (req, res) => {
  res.json({ message: 'AP Store API v2.1', version: '2.1.0', environment: config.env });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/user', userRoutes);
app.use('/api/repairs', repairRoutes);
app.use('/api/warranties', warrantyRoutes);
app.use('/api/service-centers', serviceCenterRoutes);
app.use('/api/repair-services', repairServiceRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/menus', menuRoutes);
app.use('/api', paymentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
