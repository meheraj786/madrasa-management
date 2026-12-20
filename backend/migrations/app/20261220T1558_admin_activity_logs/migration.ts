#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/37a5471072bdeb65e137af73ade1b6e267cce0d1ea877a62cecb0946df9cec32/contract';
import endContract from '../../snapshots/37a5471072bdeb65e137af73ade1b6e267cce0d1ea877a62cecb0946df9cec32/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f2758d95523d412156a4925dc001c5f4234cabd26d30a487cbd8d28e4590ce7c/contract';
import startContract from '../../snapshots/f2758d95523d412156a4925dc001c5f4234cabd26d30a487cbd8d28e4590ce7c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'activity_logs',
        columns: [
          col('action', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('actor_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('admin_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('module', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('record_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_admin_id_idx_78cc3551',
        columns: ['admin_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_created_at_idx_225d8c0f',
        columns: ['created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'activity_logs',
        index: 'activity_logs_module_created_at_idx_5a03e714',
        columns: ['module', 'created_at'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'activity_logs',
        foreignKey: {
          name: 'activity_logs_admin_id_fkey',
          columns: ['admin_id'],
          references: { schema: 'public', table: 'admin', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
