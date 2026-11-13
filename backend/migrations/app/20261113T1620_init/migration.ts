#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/84699ab528bec3b5a1e1edb694887f58523caaa6e3e436ba65d338048c536a66/contract';
import endContract from '../../snapshots/84699ab528bec3b5a1e1edb694887f58523caaa6e3e436ba65d338048c536a66/contract.json' with { type: 'json' };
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

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'admin',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'class_subjects',
        columns: [
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('subject_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('teacher_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'classes',
        columns: [
          col('academic_year', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('section', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('shift', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'classes_shift_check_00cb5e47',
            sql`"shift" IN ('morning', 'day', 'evening')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'donations',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('donation_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('donor_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('donor_phone', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('payment_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('received_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'donations_donation_type_check_3fd86b08',
            sql`"donation_type" IN ('zakat', 'sadaqah', 'lillah', 'construction', 'general')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'exam_results',
        columns: [
          col('exam_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('grade', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('marks_obtained', 'numeric(5,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 5, scale: 2 } },
          }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('subject_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('total_marks', 'numeric(5,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 5, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'exams',
        columns: [
          col('academic_year', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('exam_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'expenses',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('category', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('expense_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('payment_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'expenses_category_check_f2df6fbc',
            sql`"category" IN ('salary', 'food', 'utility', 'maintenance', 'office', 'other')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'fee_payments',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('paid_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('payment_method', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('student_fee_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('transaction_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'fee_payments_payment_method_check_614ba848',
            sql`"payment_method" IN ('cash', 'bkash', 'nagad', 'bank')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'fee_structures',
        columns: [
          col('academic_year', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('fee_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'fee_structures_fee_type_check_96dcb07e',
            sql`"fee_type" IN ('admission', 'monthly', 'hostel', 'exam', 'other')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'hostel_rooms',
        columns: [
          col('capacity', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('current_occupancy', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('floor', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('room_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'meal_attendance',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('meal_plan_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'meal_attendance_status_check_7641086f',
            sql`"status" IN ('eaten', 'skipped', 'absent')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'meal_plans',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('meal_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('menu', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'meal_plans_meal_type_check_b69949a1',
            sql`"meal_type" IN ('breakfast', 'lunch', 'dinner')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'notices',
        columns: [
          col('content', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('published_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('target_audience', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('title', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'notices_target_audience_check_fda9fe3b',
            sql`"target_audience" IN ('all', 'students', 'teachers', 'staff', 'hostel')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'staff',
        columns: [
          col('designation', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('joining_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('salary', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'student_attendance',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('remarks', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'student_attendance_status_check_32883a2c',
            sql`"status" IN ('present', 'absent', 'leave')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'student_fees',
        columns: [
          col('amount', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('due_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('fee_structure_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'student_fees_status_check_cb0eabe8',
            sql`"status" IN ('pending', 'partial', 'paid', 'overdue')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'student_hostel',
        columns: [
          col('allocated_date', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('bed_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('release_date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('room_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('student_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'students',
        columns: [
          col('address', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('admission_date', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('blood_group', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date_of_birth', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('gender', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guardian_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guardian_phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guardian_relation', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name_bn', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('residential_type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('roll_number', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('student_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('students_gender_check_6679dc61', sql`"gender" IN ('male', 'female')`),
          checkExpression(
            'students_residential_type_check_c2b497e5',
            sql`"residential_type" IN ('residential', 'non_residential')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'subjects',
        columns: [
          col('code', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'subjects_type_check_0a13de9f',
            sql`"type" IN ('general', 'islamic', 'hifz')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'teacher_attendance',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('teacher_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'teacher_attendance_status_check_32883a2c',
            sql`"status" IN ('present', 'absent', 'leave')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'teachers',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('designation', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('email', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('is_active', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('joining_date', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name_bn', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('phone', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('salary', 'numeric(10,2)', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
          }),
          col('teacher_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'timetables',
        columns: [
          col('class_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('day_of_week', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('end_time', 'time', { notNull: true, codecRef: { codecId: 'pg/time-string@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('room', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('start_time', 'time', { notNull: true, codecRef: { codecId: 'pg/time-string@1' } }),
          col('subject_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('teacher_id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'timetables_day_of_week_check_4cf1bb8d',
            sql`"day_of_week" IN ('saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday')`,
          ),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'admin',
        constraint: 'admin_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'exam_results',
        constraint: 'exam_results_exam_id_student_id_subject_id_key',
        columns: ['exam_id', 'student_id', 'subject_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'meal_attendance',
        constraint: 'meal_attendance_student_id_meal_plan_id_key',
        columns: ['student_id', 'meal_plan_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'student_attendance',
        constraint: 'student_attendance_student_id_date_key',
        columns: ['student_id', 'date'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'students',
        constraint: 'students_student_id_key',
        columns: ['student_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'teacher_attendance',
        constraint: 'teacher_attendance_teacher_id_date_key',
        columns: ['teacher_id', 'date'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'teachers',
        constraint: 'teachers_teacher_id_key',
        columns: ['teacher_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'class_subjects',
        index: 'class_subjects_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'class_subjects',
        index: 'class_subjects_subject_id_idx_89a59b1c',
        columns: ['subject_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'class_subjects',
        index: 'class_subjects_teacher_id_idx_ae9f106d',
        columns: ['teacher_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exam_results',
        index: 'exam_results_exam_id_idx_ca63cf3a',
        columns: ['exam_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exam_results',
        index: 'exam_results_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exam_results',
        index: 'exam_results_subject_id_idx_89a59b1c',
        columns: ['subject_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'exams',
        index: 'exams_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'fee_payments',
        index: 'fee_payments_student_fee_id_idx_03ec48c0',
        columns: ['student_fee_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'fee_structures',
        index: 'fee_structures_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'meal_attendance',
        index: 'meal_attendance_meal_plan_id_idx_64c562db',
        columns: ['meal_plan_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'meal_attendance',
        index: 'meal_attendance_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_attendance',
        index: 'student_attendance_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_fees',
        index: 'student_fees_fee_structure_id_idx_bab7e26f',
        columns: ['fee_structure_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_fees',
        index: 'student_fees_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_hostel',
        index: 'student_hostel_room_id_idx_c32a1e8c',
        columns: ['room_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_hostel',
        index: 'student_hostel_student_id_idx_dcf4f5c9',
        columns: ['student_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'students',
        index: 'students_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'teacher_attendance',
        index: 'teacher_attendance_teacher_id_idx_ae9f106d',
        columns: ['teacher_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'timetables',
        index: 'timetables_class_id_idx_0031a3d7',
        columns: ['class_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'timetables',
        index: 'timetables_subject_id_idx_89a59b1c',
        columns: ['subject_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'timetables',
        index: 'timetables_teacher_id_idx_ae9f106d',
        columns: ['teacher_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'class_subjects',
        foreignKey: {
          name: 'class_subjects_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'class_subjects',
        foreignKey: {
          name: 'class_subjects_subject_id_fkey',
          columns: ['subject_id'],
          references: { schema: 'public', table: 'subjects', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'class_subjects',
        foreignKey: {
          name: 'class_subjects_teacher_id_fkey',
          columns: ['teacher_id'],
          references: { schema: 'public', table: 'teachers', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_results',
        foreignKey: {
          name: 'exam_results_exam_id_fkey',
          columns: ['exam_id'],
          references: { schema: 'public', table: 'exams', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_results',
        foreignKey: {
          name: 'exam_results_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exam_results',
        foreignKey: {
          name: 'exam_results_subject_id_fkey',
          columns: ['subject_id'],
          references: { schema: 'public', table: 'subjects', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'exams',
        foreignKey: {
          name: 'exams_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'fee_payments',
        foreignKey: {
          name: 'fee_payments_student_fee_id_fkey',
          columns: ['student_fee_id'],
          references: { schema: 'public', table: 'student_fees', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'fee_structures',
        foreignKey: {
          name: 'fee_structures_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'meal_attendance',
        foreignKey: {
          name: 'meal_attendance_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'meal_attendance',
        foreignKey: {
          name: 'meal_attendance_meal_plan_id_fkey',
          columns: ['meal_plan_id'],
          references: { schema: 'public', table: 'meal_plans', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_attendance',
        foreignKey: {
          name: 'student_attendance_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_fees',
        foreignKey: {
          name: 'student_fees_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_fees',
        foreignKey: {
          name: 'student_fees_fee_structure_id_fkey',
          columns: ['fee_structure_id'],
          references: { schema: 'public', table: 'fee_structures', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_hostel',
        foreignKey: {
          name: 'student_hostel_student_id_fkey',
          columns: ['student_id'],
          references: { schema: 'public', table: 'students', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_hostel',
        foreignKey: {
          name: 'student_hostel_room_id_fkey',
          columns: ['room_id'],
          references: { schema: 'public', table: 'hostel_rooms', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'students',
        foreignKey: {
          name: 'students_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'teacher_attendance',
        foreignKey: {
          name: 'teacher_attendance_teacher_id_fkey',
          columns: ['teacher_id'],
          references: { schema: 'public', table: 'teachers', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'timetables',
        foreignKey: {
          name: 'timetables_class_id_fkey',
          columns: ['class_id'],
          references: { schema: 'public', table: 'classes', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'timetables',
        foreignKey: {
          name: 'timetables_subject_id_fkey',
          columns: ['subject_id'],
          references: { schema: 'public', table: 'subjects', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'timetables',
        foreignKey: {
          name: 'timetables_teacher_id_fkey',
          columns: ['teacher_id'],
          references: { schema: 'public', table: 'teachers', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
