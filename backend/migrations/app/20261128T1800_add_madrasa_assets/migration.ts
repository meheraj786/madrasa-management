#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/2027053b20f4162a5703dcb8ebc729d0cbf94b2d936d4657f37981281053f27b/contract';
import endContract from '../../snapshots/2027053b20f4162a5703dcb8ebc729d0cbf94b2d936d4657f37981281053f27b/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/6302c40f0dfe643af7b4001523c10fcc1510714c12bd8a9545764d248a7fd137/contract';
import startContract from '../../snapshots/6302c40f0dfe643af7b4001523c10fcc1510714c12bd8a9545764d248a7fd137/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'assets',
        columns: [
          col('active_quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('comments', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('inactive_quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('purchase_date', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('repairable_quantity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('storage_location', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'assets',
        index: 'assets_category_idx_f2600f8e',
        columns: ['category'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
