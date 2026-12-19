#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0ef880da7feeea4924fbfba050a8e5fa7ffc764d48e07a974c2d7e87286bd9ce/contract';
import endContract from '../../snapshots/0ef880da7feeea4924fbfba050a8e5fa7ffc764d48e07a974c2d7e87286bd9ce/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/cf49dc809b32ddc498d7132f2e1254aa0ed0f251436ba0974d2a1496d411b0e5/contract';
import startContract from '../../snapshots/cf49dc809b32ddc498d7132f2e1254aa0ed0f251436ba0974d2a1496d411b0e5/contract.json' with { type: 'json' };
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
        table: 'lifetime_member_contributions',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('member_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('month', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('payment_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('received_at', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'lifetime_member_contributions_payment_method_check_614ba848',
            sql`"payment_method" IN ('cash', 'bkash', 'nagad', 'bank')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'lifetime_members',
        columns: [
          col('age', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('annual_minimum', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('count_from_january', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('father_or_husband', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('joining_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('member_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('member_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('mobile', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('occupation', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('payment_frequency', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('permanent_address', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('present_address', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('referrer_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('referrer_phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'lifetime_members_member_type_check_76471b61',
            sql`"member_type" IN ('ansari', 'badri')`,
          ),
          checkExpression(
            'lifetime_members_payment_frequency_check_e64aef1f',
            sql`"payment_frequency" IN ('monthly', 'yearly')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'lifetime_member_contributions',
        constraint: 'lifetime_member_contributions_member_id_month_key',
        columns: ['member_id', 'month'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'lifetime_members',
        constraint: 'lifetime_members_member_number_key',
        columns: ['member_number'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'lifetime_member_contributions',
        index: 'lifetime_member_contributions_member_id_idx_10d5a0e2',
        columns: ['member_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'lifetime_member_contributions',
        foreignKey: {
          name: 'lifetime_member_contributions_member_id_fkey',
          columns: ['member_id'],
          references: { schema: 'public', table: 'lifetime_members', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
