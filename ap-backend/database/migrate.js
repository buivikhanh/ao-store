import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getPool, initializeDatabase } from '../src/config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function migrate() {
  try {
    console.log('🚀 Starting database migrations...\n');

    // Initialize database connection
    await initializeDatabase();
    const pool = getPool();

    // Read all migration files
    const migrationsDir = path.join(__dirname, 'migrations');
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort();

    const setup = await pool.getConnection();
    await setup.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (name VARCHAR(255) PRIMARY KEY, applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)'
    );
    const [appliedRows] = await setup.query('SELECT name FROM schema_migrations');
    setup.release();
    const applied = new Set(appliedRows.map((row) => row.name));

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`⏭️  Skipping ${file} (already applied)`);
        continue;
      }

      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf-8');

      console.log(`⏳ Running migration: ${file}`);

      const connection = await pool.getConnection();
      try {
        // Split by semicolon and execute each statement
        const statements = sql
          .split(';')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        for (const statement of statements) {
          await connection.query(statement);
        }

        await connection.query('INSERT INTO schema_migrations (name) VALUES (?)', [file]);
        console.log(`✅ ${file} completed\n`);
      } catch (error) {
        console.error(`❌ Error in ${file}:`, error.message);
        throw error;
      } finally {
        connection.release();
      }
    }

    console.log('\n✅ All migrations completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
}

migrate();
