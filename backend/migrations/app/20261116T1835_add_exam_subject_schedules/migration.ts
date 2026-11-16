#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/5b6e37fe4ca2874c027269f231bcecd0495e7d9d56ed831209b1b2bfd5eeb849/contract';
import startContract from '../../snapshots/5b6e37fe4ca2874c027269f231bcecd0495e7d9d56ed831209b1b2bfd5eeb849/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/db47ec3c0e6f257f083687e05bfe9282b17948ac52931240e9e3cae98b889202/contract';
import endContract from '../../snapshots/db47ec3c0e6f257f083687e05bfe9282b17948ac52931240e9e3cae98b889202/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'exam_schedules',
        columns: [
          col('academic_year', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('end_time', 'time', { notNull: true, codecRef: { codecId: 'pg/time-string@1' } }),
          col('exam_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('start_time', 'time', { notNull: true, codecRef: { codecId: 'pg/time-string@1' } }),
          col('subject_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'exam_schedules',
        constraint: 'exam_schedules_name_class_id_subject_id_academic_year_key',
        columns: ['name', 'class_id', 'subject_id', 'academic_year'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exam_schedules',
        index: 'exam_schedules_class_id_academic_year_idx_41bc8e81',
        columns: ['class_id', 'academic_year'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exam_schedules',
        index: 'exam_schedules_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exam_schedules',
        index: 'exam_schedules_subject_id_idx_89a59b1c',
        columns: ['subject_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_schedules',
        foreignKey: {
          name: 'exam_schedules_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_schedules',
        foreignKey: {
          name: 'exam_schedules_subject_id_fkey',
          columns: ['subject_id'],
          references: { schema: 'public', table: 'subjects', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
