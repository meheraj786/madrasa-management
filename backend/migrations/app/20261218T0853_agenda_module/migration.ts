#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/33d9111df427ff6e716b27e6d4e5cc4bfeede0e5bf005a6fd6fbf928c34af52f/contract';
import startContract from '../../snapshots/33d9111df427ff6e716b27e6d4e5cc4bfeede0e5bf005a6fd6fbf928c34af52f/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/b2218e27d0ebcd0edf95e5dbb5ba6b6f11e9fc348b7bbd5b9d2f178591c0448b/contract';
import endContract from '../../snapshots/b2218e27d0ebcd0edf95e5dbb5ba6b6f11e9fc348b7bbd5b9d2f178591c0448b/contract.json' with { type: 'json' };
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
        table: 'agenda_comments',
        columns: [
          col('admin_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('agenda_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('comment', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'agendas',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('decision', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('decision_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('due_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('priority', 'text', {
            notNull: true,
            default: lit('medium'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('pending'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('topic', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'agendas_priority_check_4fb75310',
            sql`"priority" IN ('low', 'medium', 'high', 'urgent')`,
          ),
          checkExpression(
            'agendas_status_check_73cf92d6',
            sql`"status" IN ('pending', 'in_progress', 'completed', 'cancelled')`,
          ),
        ],
      }),
      this.createIndex({
        schema: 'public',
        table: 'agenda_comments',
        index: 'agenda_comments_admin_id_idx_78cc3551',
        columns: ['admin_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'agenda_comments',
        index: 'agenda_comments_agenda_id_created_at_idx_c4f0dba9',
        columns: ['agenda_id', 'created_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'agenda_comments',
        index: 'agenda_comments_agenda_id_idx_00991fff',
        columns: ['agenda_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'agendas',
        index: 'agendas_due_date_idx_3bbceba8',
        columns: ['due_date'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'agendas',
        index: 'agendas_status_idx_e98638ab',
        columns: ['status'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'agenda_comments',
        foreignKey: {
          name: 'agenda_comments_agenda_id_fkey',
          columns: ['agenda_id'],
          references: { schema: 'public', table: 'agendas', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'agenda_comments',
        foreignKey: {
          name: 'agenda_comments_admin_id_fkey',
          columns: ['admin_id'],
          references: { schema: 'public', table: 'admin', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
