#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/84699ab528bec3b5a1e1edb694887f58523caaa6e3e436ba65d338048c536a66/contract';
import startContract from '../../snapshots/84699ab528bec3b5a1e1edb694887f58523caaa6e3e436ba65d338048c536a66/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d17e7dd0544522e11428f60410d273a71d68e71cf527f58c78c0551ffe0a7c4b/contract';
import endContract from '../../snapshots/d17e7dd0544522e11428f60410d273a71d68e71cf527f58c78c0551ffe0a7c4b/contract.json' with { type: 'json' };
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

const contract = contractFromJson<End>(endContract);
const { sql: query, raw } = postgres({ contract });

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'meal_attendance',
        constraint: 'meal_attendance_student_id_meal_plan_id_key',
      }),
      this.addColumn({
        schema: 'public',
        table: 'meal_attendance',
        column: col('date', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
      }),
      this.dataTransform(contract, 'backfill-meal_attendance-date', {
        backfillsColumn: { schema: 'public', table: 'meal_attendance', column: 'date' },
        check: () => query.public.meal_attendance.select('id').where((f, fns) => fns.eq(f.date, null)).limit(1),
        run: () => raw.sql`UPDATE public.meal_attendance AS attendance SET date = plans.date FROM public.meal_plans AS plans WHERE attendance.meal_plan_id = plans.id AND attendance.date IS NULL`.affectedCount().build(),
      }),
      this.setNotNull({ schema: 'public', table: 'meal_attendance', column: 'date' }),
      this.addColumn({
        schema: 'public',
        table: 'meal_attendance',
        column: col('meal_type', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dataTransform(contract, 'backfill-meal_attendance-meal_type', {
        backfillsColumn: { schema: 'public', table: 'meal_attendance', column: 'meal_type' },
        check: () => query.public.meal_attendance.select('id').where((f, fns) => fns.eq(f.meal_type, null)).limit(1),
        run: () => raw.sql`UPDATE public.meal_attendance AS attendance SET meal_type = plans.meal_type FROM public.meal_plans AS plans WHERE attendance.meal_plan_id = plans.id AND attendance.meal_type IS NULL`.affectedCount().build(),
      }),
      this.setNotNull({ schema: 'public', table: 'meal_attendance', column: 'meal_type' }),
      this.dropNotNull({ schema: 'public', table: 'meal_attendance', column: 'meal_plan_id' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'meal_attendance',
        constraint: 'meal_attendance_meal_type_check_b69949a1',
        expression: sql`"meal_type" IN ('breakfast', 'lunch', 'dinner')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'meal_attendance',
        constraint: 'meal_attendance_student_id_date_meal_type_key',
        columns: ['student_id', 'date', 'meal_type'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
