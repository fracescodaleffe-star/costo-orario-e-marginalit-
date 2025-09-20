import { Kysely, SqliteDialect } from 'kysely';
import DatabaseConstructor from 'better-sqlite3';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { Database } from '../types/database';

const DATA_DIR = join(process.cwd(), '..', 'data');
const DB_FILE = join(DATA_DIR, 'database.sqlite');

export const createDb = () => {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }

  const dialect = new SqliteDialect({
    database: new DatabaseConstructor(DB_FILE)
  });

  return new Kysely<Database>({
    dialect
  });
};

export const initializeSchema = async (db: Kysely<Database>) => {
  await db.schema
    .createTable('collaborators')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('email', 'text')
    .addColumn('phone', 'text')
    .addColumn('price_percentage', 'numeric', (col) => col.notNull().defaultTo(100))
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createTable('services')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('name', 'text', (col) => col.notNull())
    .addColumn('description', 'text')
    .addColumn('base_price', 'numeric', (col) => col.notNull().defaultTo(0))
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createIndex('idx_services_name')
    .ifNotExists()
    .on('services')
    .column('name')
    .unique()
    .execute();

  await db.schema
    .createTable('collaborator_services')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('collaborator_id', 'integer', (col) => col.notNull().references('collaborators.id').onDelete('cascade'))
    .addColumn('service_id', 'integer', (col) => col.notNull().references('services.id').onDelete('cascade'))
    .addColumn('price', 'numeric', (col) => col.notNull())
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .addUniqueConstraint('uniq_collaborator_service', ['collaborator_id', 'service_id'])
    .execute();

  await db.schema
    .createTable('daily_performances')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('collaborator_id', 'integer', (col) => col.notNull().references('collaborators.id').onDelete('cascade'))
    .addColumn('service_id', 'integer', (col) => col.notNull().references('services.id').onDelete('cascade'))
    .addColumn('date', 'text', (col) => col.notNull())
    .addColumn('quantity', 'integer', (col) => col.notNull().defaultTo(1))
    .addColumn('notes', 'text')
    .addColumn('patient_code', 'text')
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createTable('orthodontic_performances')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('patient_first_name', 'text', (col) => col.notNull())
    .addColumn('patient_last_name', 'text', (col) => col.notNull())
    .addColumn('fee', 'numeric', (col) => col.notNull())
    .addColumn('date', 'text', (col) => col.notNull())
    .addColumn('notes', 'text')
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createTable('employees')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('first_name', 'text', (col) => col.notNull())
    .addColumn('last_name', 'text', (col) => col.notNull())
    .addColumn('contract_hours_per_week', 'integer', (col) => col.notNull().defaultTo(40))
    .addColumn('vacation_days_per_year', 'integer', (col) => col.notNull().defaultTo(22))
    .addColumn('monday_hours', 'numeric', (col) => col.notNull().defaultTo(8))
    .addColumn('tuesday_hours', 'numeric', (col) => col.notNull().defaultTo(8))
    .addColumn('wednesday_hours', 'numeric', (col) => col.notNull().defaultTo(8))
    .addColumn('thursday_hours', 'numeric', (col) => col.notNull().defaultTo(8))
    .addColumn('friday_hours', 'numeric', (col) => col.notNull().defaultTo(8))
    .addColumn('saturday_hours', 'numeric', (col) => col.notNull().defaultTo(0))
    .addColumn('sunday_hours', 'numeric', (col) => col.notNull().defaultTo(0))
    .addColumn('non_working_hours', 'text')
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();

  await db.schema
    .createTable('employee_time_entries')
    .ifNotExists()
    .addColumn('id', 'integer', (col) => col.primaryKey().autoIncrement())
    .addColumn('employee_id', 'integer', (col) => col.notNull().references('employees.id').onDelete('cascade'))
    .addColumn('date', 'text', (col) => col.notNull())
    .addColumn('entry_type', 'text', (col) => col.notNull())
    .addColumn('hours_worked', 'numeric', (col) => col.notNull().defaultTo(0))
    .addColumn('notes', 'text')
    .addColumn('source', 'text', (col) => col.notNull().defaultTo('manual'))
    .addColumn('original_hours_worked', 'numeric')
    .addColumn('created_at', 'text', (col) => col.notNull().defaultTo('CURRENT_TIMESTAMP'))
    .execute();
};
