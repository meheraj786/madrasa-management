#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/2027053b20f4162a5703dcb8ebc729d0cbf94b2d936d4657f37981281053f27b/contract';
import startContract from '../../snapshots/2027053b20f4162a5703dcb8ebc729d0cbf94b2d936d4657f37981281053f27b/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/33d9111df427ff6e716b27e6d4e5cc4bfeede0e5bf005a6fd6fbf928c34af52f/contract';
import endContract from '../../snapshots/33d9111df427ff6e716b27e6d4e5cc4bfeede0e5bf005a6fd6fbf928c34af52f/contract.json' with { type: 'json' };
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
      this.dropConstraint({
        schema: 'public',
        table: 'students',
        constraint: 'students_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropCheckConstraint({
        schema: 'public',
        table: 'classes',
        constraint: 'classes_shift_check_00cb5e47',
      }),
      this.createTable({
        schema: 'public',
        table: 'student_enrollments',
        columns: [
          col('admission_date', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('roll_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('age_group', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('imdad_amount', 'numeric(10,2)', {
          codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('inactive_reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('is_reverted_muslim', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('receives_imdad', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'students',
        column: col('residential_level', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'students', column: 'class_id' }),
      this.dropNotNull({ schema: 'public', table: 'students', column: 'roll_number' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'classes',
        constraint: 'classes_shift_check_17f8f39e',
        expression: sql`"shift" IN ('morning', 'day', 'evening', 'night')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'student_enrollments',
        constraint: 'student_enrollments_student_id_class_id_key',
        columns: ['student_id', 'class_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'student_enrollments',
        constraint: 'student_enrollments_class_id_roll_number_key',
        columns: ['class_id', 'roll_number'],
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'students',
        constraint: 'students_age_group_check_802aacc2',
        expression: sql`"age_group" IN ('child', 'adolescent', 'young', 'adult', 'middle_aged', 'elderly')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'students',
        constraint: 'students_residential_level_check_6b105736',
        expression: sql`"residential_level" IN ('full_residential', 'residential', 'partial_residential')`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_enrollments',
        index: 'student_enrollments_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_enrollments',
        index: 'student_enrollments_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_enrollments',
        foreignKey: {
          name: 'student_enrollments_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_enrollments',
        foreignKey: {
          name: 'student_enrollments_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'students',
        foreignKey: {
          name: 'students_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
