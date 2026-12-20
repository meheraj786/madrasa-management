#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/616b488a2ab1d0148a9ad69f41d49203dd9f0460ec5d48d555681060e89c1795/contract';
import startContract from '../../snapshots/616b488a2ab1d0148a9ad69f41d49203dd9f0460ec5d48d555681060e89c1795/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/e254e6e572db21f4b4deb4d6c6eae674377c49721d2ee4c7d1a2f57757cb12d1/contract';
import endContract from '../../snapshots/e254e6e572db21f4b4deb4d6c6eae674377c49721d2ee4c7d1a2f57757cb12d1/contract.json' with { type: 'json' };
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
        table: 'academic_years',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('end_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('start_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'institution_settings',
        columns: [
          col('current_academic_year_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'classes',
        column: col('academic_year_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.addUnique({
        schema: 'public',
        table: 'academic_years',
        constraint: 'academic_years_name_key',
        columns: ['name'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'classes',
        index: 'classes_academic_year_id_idx_027890e9',
        columns: ['academic_year_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'institution_settings',
        index: 'institution_settings_current_academic_year_id_idx_d20b0b26',
        columns: ['current_academic_year_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'classes',
        foreignKey: {
          name: 'classes_academic_year_id_fkey',
          columns: ['academic_year_id'],
          references: { schema: 'public', table: 'academic_years', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'institution_settings',
        foreignKey: {
          name: 'institution_settings_current_academic_year_id_fkey',
          columns: ['current_academic_year_id'],
          references: { schema: 'public', table: 'academic_years', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
