#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/9b9ddff7e4bcd04546204cc060004993d746d9de74816c1f87ae3dd3eaac2961/contract';
import endContract from '../../snapshots/9b9ddff7e4bcd04546204cc060004993d746d9de74816c1f87ae3dd3eaac2961/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b8a37fb7e65dc87422049c6b5de5cd1d4c537e934de78f8f7b5d9bf9d6c1a963/contract';
import startContract from '../../snapshots/b8a37fb7e65dc87422049c6b5de5cd1d4c537e934de78f8f7b5d9bf9d6c1a963/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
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
        table: 'salary_payments',
        columns: [
          col('balance', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('base_salary', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('bonus', 'numeric(10,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('daily_salary_rate', 'numeric(10,2)', {
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('deductions', 'numeric(10,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('extra_duty_allowance', 'numeric(10,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('payment_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('payment_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('previous_due', 'numeric(10,2)', {
            notNull: true,
            default: lit('0.00'),
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('recipient_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('salary_month', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('staff_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('teacher_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('total_paid', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('total_payable', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('voucher_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'salary_payments_recipient_type_check_dd77eb20',
            sql`"recipient_type" IN ('teacher', 'staff')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'salary_payments',
        constraint: 'salary_payments_recipient_type_salary_month_teacher_id_key',
        columns: ['recipient_type', 'salary_month', 'teacher_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'salary_payments',
        constraint: 'salary_payments_recipient_type_salary_month_staff_id_key',
        columns: ['recipient_type', 'salary_month', 'staff_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'salary_payments',
        index: 'salary_payments_recipient_type_idx_edf47da2',
        columns: ['recipient_type'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'salary_payments',
        index: 'salary_payments_salary_month_idx_0e0fd89b',
        columns: ['salary_month'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'salary_payments',
        index: 'salary_payments_staff_id_idx_416d53f4',
        columns: ['staff_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'salary_payments',
        index: 'salary_payments_teacher_id_idx_ae9f106d',
        columns: ['teacher_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'salary_payments',
        foreignKey: {
          name: 'salary_payments_teacher_id_fkey',
          columns: ['teacher_id'],
          references: { schema: 'public', table: 'teachers', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'salary_payments',
        foreignKey: {
          name: 'salary_payments_staff_id_fkey',
          columns: ['staff_id'],
          references: { schema: 'public', table: 'staff', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
