#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/e254e6e572db21f4b4deb4d6c6eae674377c49721d2ee4c7d1a2f57757cb12d1/contract';
import startContract from '../../snapshots/e254e6e572db21f4b4deb4d6c6eae674377c49721d2ee4c7d1a2f57757cb12d1/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f2758d95523d412156a4925dc001c5f4234cabd26d30a487cbd8d28e4590ce7c/contract';
import endContract from '../../snapshots/f2758d95523d412156a4925dc001c5f4234cabd26d30a487cbd8d28e4590ce7c/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'admin_permissions',
        columns: [
          col('admin_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('can_create', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('can_delete', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('can_update', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('can_view', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('module', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'admin',
        column: col('is_super_admin', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'admin_permissions',
        constraint: 'admin_permissions_admin_id_module_key',
        columns: ['admin_id', 'module'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'admin_permissions',
        index: 'admin_permissions_admin_id_idx_78cc3551',
        columns: ['admin_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'admin_permissions',
        foreignKey: {
          name: 'admin_permissions_admin_id_fkey',
          columns: ['admin_id'],
          references: { schema: 'public', table: 'admin', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
