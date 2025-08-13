import fs from 'fs';
import path from 'path';
import db from './connection';
import logger from '../utils/logger';

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

interface Migration {
  id: string;
  name: string;
  sql: string;
}

async function createMigrationsTable(): Promise<void> {
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  await db.query(createTableSQL);
  logger.info('Migrations table created/verified');
}

async function getExecutedMigrations(): Promise<string[]> {
  const result = await db.query('SELECT name FROM migrations ORDER BY id');
  return result.rows.map((row: any) => row.name);
}

async function executeMigration(name: string, sql: string): Promise<void> {
  try {
    await db.transaction(async (client) => {
      // Execute the migration SQL
      await client.query(sql);
      
      // Record the migration
      await client.query(
        'INSERT INTO migrations (name) VALUES ($1)',
        [name]
      );
    });
    
    logger.info(`Migration executed successfully: ${name}`);
  } catch (error) {
    logger.error(`Migration failed: ${name}`, error);
    throw error;
  }
}

async function loadMigrations(): Promise<Migration[]> {
  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter(file => file.endsWith('.sql'))
    .sort();
  
  const migrations: Migration[] = [];
  
  for (const file of files) {
    const filePath = path.join(MIGRATIONS_DIR, file);
    const sql = fs.readFileSync(filePath, 'utf8');
    const name = file.replace('.sql', '');
    
    migrations.push({ id: name, name, sql });
  }
  
  return migrations;
}

async function runMigrations(): Promise<void> {
  try {
    await db.connect();
    await createMigrationsTable();
    
    const executedMigrations = await getExecutedMigrations();
    const allMigrations = await loadMigrations();
    
    const pendingMigrations = allMigrations.filter(
      migration => !executedMigrations.includes(migration.name)
    );
    
    if (pendingMigrations.length === 0) {
      logger.info('No pending migrations');
      return;
    }
    
    logger.info(`Found ${pendingMigrations.length} pending migrations`);
    
    for (const migration of pendingMigrations) {
      logger.info(`Executing migration: ${migration.name}`);
      await executeMigration(migration.name, migration.sql);
    }
    
    logger.info('All migrations completed successfully');
  } catch (error) {
    logger.error('Migration process failed:', error);
    throw error;
  } finally {
    await db.disconnect();
  }
}

// Run migrations if this file is executed directly
if (require.main === module) {
  runMigrations()
    .then(() => {
      logger.info('Migration process completed');
      process.exit(0);
    })
    .catch((error) => {
      logger.error('Migration process failed:', error);
      process.exit(1);
    });
}

export { runMigrations };
