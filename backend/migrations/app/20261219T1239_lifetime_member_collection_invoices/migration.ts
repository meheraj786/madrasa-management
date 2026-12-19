#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0ef880da7feeea4924fbfba050a8e5fa7ffc764d48e07a974c2d7e87286bd9ce/contract';
import startContract from '../../snapshots/0ef880da7feeea4924fbfba050a8e5fa7ffc764d48e07a974c2d7e87286bd9ce/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/bd9ad7360a77d611bfb8da7c6609dd67835bc916e85389df6747e4d924e0b5ef/contract';
import endContract from '../../snapshots/bd9ad7360a77d611bfb8da7c6609dd67835bc916e85389df6747e4d924e0b5ef/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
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
        table: 'lifetime_member_collections',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('invoice_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('member_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('payment_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('received_at', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('total_amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'lifetime_member_collections_payment_method_check_614ba848',
            sql`"payment_method" IN ('cash', 'bkash', 'nagad', 'bank')`,
          ),
        ],
      }),
      this.addColumn({
        schema: 'public',
        table: 'lifetime_member_contributions',
        column: col('collection_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'lifetime_member_collections',
        constraint: 'lifetime_member_collections_invoice_number_key',
        columns: ['invoice_number'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'lifetime_member_collections',
        index: 'lifetime_member_collections_member_id_idx_10d5a0e2',
        columns: ['member_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'lifetime_member_contributions',
        index: 'lifetime_member_contributions_collection_id_idx_2151ded8',
        columns: ['collection_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'lifetime_member_collections',
        foreignKey: {
          name: 'lifetime_member_collections_member_id_fkey',
          columns: ['member_id'],
          references: { schema: 'public', table: 'lifetime_members', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'lifetime_member_contributions',
        foreignKey: {
          name: 'lifetime_member_contributions_collection_id_fkey',
          columns: ['collection_id'],
          references: { schema: 'public', table: 'lifetime_member_collections', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
