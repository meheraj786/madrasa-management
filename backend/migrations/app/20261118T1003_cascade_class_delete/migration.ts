#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1dbb72ffdebb9af77f4a7f380549f0845a4541013af188629719224d86420c94/contract';
import startContract from '../../snapshots/1dbb72ffdebb9af77f4a7f380549f0845a4541013af188629719224d86420c94/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/35ec142e01fd4dea03576a783b14e8b5a3b380344d50698b1d749b62df68c045/contract';
import endContract from '../../snapshots/35ec142e01fd4dea03576a783b14e8b5a3b380344d50698b1d749b62df68c045/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'class_subjects',
        constraint: 'class_subjects_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'exam_results',
        constraint: 'exam_results_exam_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'exam_results',
        constraint: 'exam_results_student_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'exam_schedules',
        constraint: 'exam_schedules_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'exams',
        constraint: 'exams_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'fee_payments',
        constraint: 'fee_payments_student_fee_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'fee_structures',
        constraint: 'fee_structures_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'meal_attendance',
        constraint: 'meal_attendance_student_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'student_attendance',
        constraint: 'student_attendance_student_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'student_fees',
        constraint: 'student_fees_student_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'student_hostel',
        constraint: 'student_hostel_student_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'students',
        constraint: 'students_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'timetables',
        constraint: 'timetables_class_id_fkey',
        kind: 'foreignKey',
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'class_subjects',
        foreignKey: {
          name: 'class_subjects_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_results',
        foreignKey: {
          name: 'exam_results_exam_id_fkey',
          columns: ['exam_id'],
          references: { schema: 'public', table: 'exams', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_results',
        foreignKey: {
          name: 'exam_results_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_schedules',
        foreignKey: {
          name: 'exam_schedules_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exams',
        foreignKey: {
          name: 'exams_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'fee_payments',
        foreignKey: {
          name: 'fee_payments_student_fee_id_fkey',
          columns: ['student_fee_id'],
          references: { schema: 'public', table: 'student_fees', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'fee_structures',
        foreignKey: {
          name: 'fee_structures_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'meal_attendance',
        foreignKey: {
          name: 'meal_attendance_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_attendance',
        foreignKey: {
          name: 'student_attendance_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_fees',
        foreignKey: {
          name: 'student_fees_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_hostel',
        foreignKey: {
          name: 'student_hostel_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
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
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'timetables',
        foreignKey: {
          name: 'timetables_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
