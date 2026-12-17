import mysql from 'mysql2/promise';
import config from './env.js';
import { AppError } from '../utils/errors.js';

let pool;

export async function initializeDatabase() {
  pool = mysql.createPool({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
    port: config.database.port,
    waitForConnections: config.database.waitForConnections,
    connectionLimit: config.database.connectionLimit,
    queueLimit: config.database.queueLimit,
    charset: 'utf8mb4',
    decimalNumbers: true,
    enableKeepAlive: true,
    keepAliveInitialDelay: 30000,
  });

  try {
    const connection = await Promise.race([
      pool.getConnection(),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Connection timeout')), 5000)),
    ]);
    console.warn('Database connected successfully');
    connection.release();
  } catch (connError) {
    console.warn(`Database connection warning: ${connError.message}`);
    console.warn('Requests that need the database will fail with 503 until it is reachable.');
  }

  return pool;
}

export function getPool() {
  if (!pool) {
    throw new Error('Database pool not initialized. Call initializeDatabase() first.');
  }
  return pool;
}

function toDatabaseError(error) {
  if (error instanceof AppError) return error;
  const unavailable = ['ECONNREFUSED', 'ETIMEDOUT', 'PROTOCOL_CONNECTION_LOST', 'ENOTFOUND'];
  if (
    unavailable.includes(error.code) ||
    error.message === 'Database pool not initialized. Call initializeDatabase() first.'
  ) {
    return new AppError(503, 'DATABASE_UNAVAILABLE', 'Database is currently unavailable');
  }
  if (error.code === 'ER_NO_SUCH_TABLE' || error.code === 'ER_BAD_FIELD_ERROR') {
    console.error(`Database schema is out of date: ${error.message}. Run "npm run migrate".`);
    return new AppError(
      503,
      'DATABASE_SCHEMA_OUTDATED',
      'Database schema is out of date, run the migrations'
    );
  }
  return error;
}

// Pass `conn` to run inside a transaction opened with withTransaction.
export async function executeQuery(sql, params = [], conn = null) {
  try {
    if (conn) {
      const [results] = await conn.query(sql, params);
      return results;
    }
    const [results] = await getPool().query(sql, params);
    return results;
  } catch (error) {
    throw toDatabaseError(error);
  }
}

export async function withTransaction(work) {
  let connection;
  try {
    connection = await getPool().getConnection();
  } catch (error) {
    throw toDatabaseError(error);
  }
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw toDatabaseError(error);
  } finally {
    connection.release();
  }
}

export default { initializeDatabase, getPool, executeQuery, withTransaction };
