import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (isProduction) {
    throw new Error('JWT_SECRET must be set (at least 32 characters) in production');
  }
  console.warn(
    'JWT_SECRET missing or too short: using a temporary secret, tokens reset on restart'
  );
  return crypto.randomBytes(32).toString('hex');
}

const config = {
  env: process.env.NODE_ENV || 'development',
  isProduction,
  port: process.env.PORT || 5000,

  // Database Config
  database: {
    host: process.env.DATABASE_HOST || 'localhost',
    user: process.env.DATABASE_USER || 'root',
    password: process.env.DATABASE_PASSWORD || '',
    database: process.env.DATABASE_NAME || 'ecommerce_db',
    port: process.env.DATABASE_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  },

  // JWT Config
  jwt: {
    secret: resolveJwtSecret(),
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  // Encryption Config (AES-256 key as 64 hex chars)
  encryption: {
    key: process.env.ENCRYPTION_KEY,
  },

  appUrl: process.env.APP_URL || 'http://localhost:5173',

  // Email Config
  email: {
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
  },

  // File Upload Config
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '5242880'),
    allowedExtensions: (process.env.ALLOWED_EXTENSIONS || 'jpg,jpeg,png,gif').split(','),
  },

  // CORS Config
  cors: {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:5173')
      .split(',')
      .map((url) => url.trim()),
    credentials: true,
  },

  // Logging Config
  logging: {
    level: process.env.LOG_LEVEL || 'info',
  },
};

export default config;
