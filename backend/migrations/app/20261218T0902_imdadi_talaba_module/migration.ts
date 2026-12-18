#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/b2218e27d0ebcd0edf95e5dbb5ba6b6f11e9fc348b7bbd5b9d2f178591c0448b/contract';
import startContract from '../../snapshots/b2218e27d0ebcd0edf95e5dbb5ba6b6f11e9fc348b7bbd5b9d2f178591c0448b/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b8a37fb7e65dc87422049c6b5de5cd1d4c537e934de78f8f7b5d9bf9d6c1a963/contract';
import endContract from '../../snapshots/b8a37fb7e65dc87422049c6b5de5cd1d4c537e934de78f8f7b5d9bf9d6c1a963/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'imdad_monthly_records',
        columns: [
          col('amount_received', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('budget_amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('extra_cost_amount', 'numeric(10,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('extra_cost_note', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('month', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('received_date', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'imdad_students',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('monthly_budget', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'imdad_monthly_records',
        constraint: 'imdad_monthly_records_student_id_month_key',
        columns: ['student_id', 'month'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'imdad_students',
        constraint: 'imdad_students_student_id_key',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'imdad_monthly_records',
        index: 'imdad_monthly_records_month_idx_b253d428',
        columns: ['month'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'imdad_monthly_records',
        index: 'imdad_monthly_records_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'imdad_monthly_records',
        foreignKey: {
          name: 'imdad_monthly_records_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'imdad_students',
        foreignKey: {
          name: 'imdad_students_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
