#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/42c1f47352759d625c141978b020517890307c1c936553d697fe0cc8350accb9/contract';
import startContract from '../../snapshots/42c1f47352759d625c141978b020517890307c1c936553d697fe0cc8350accb9/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/6302c40f0dfe643af7b4001523c10fcc1510714c12bd8a9545764d248a7fd137/contract';
import endContract from '../../snapshots/6302c40f0dfe643af7b4001523c10fcc1510714c12bd8a9545764d248a7fd137/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, fn, primaryKey, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'library_books',
        columns: [
          col('active_copies', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('author', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('comments', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('inactive_copies', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('purchase_date', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createIndex({
        schema: 'public',
        table: 'library_books',
        index: 'library_books_category_idx_f2600f8e',
        columns: ['category'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
