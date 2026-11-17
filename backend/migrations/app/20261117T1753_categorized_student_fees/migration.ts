#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1dbb72ffdebb9af77f4a7f380549f0845a4541013af188629719224d86420c94/contract';
import endContract from '../../snapshots/1dbb72ffdebb9af77f4a7f380549f0845a4541013af188629719224d86420c94/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/c3caf70b171a9a3b1951b94d56e863c137248355f1e00b2b4aa50d45aa2e33ab/contract';
import startContract from '../../snapshots/c3caf70b171a9a3b1951b94d56e863c137248355f1e00b2b4aa50d45aa2e33ab/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'student_fees',
        column: col('exam_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'student_fees',
        column: col('fee_month', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'student_fees',
        column: col('fee_type', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'student_fees', column: 'fee_structure_id' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'student_fees',
        constraint: 'student_fees_fee_type_check_96dcb07e',
        expression: sql`"fee_type" IN ('admission', 'monthly', 'hostel', 'exam', 'other')`,
      }),
      this.createIndex({
        schema: 'public',
        table: 'student_fees',
        index: 'student_fees_exam_id_idx_ca63cf3a',
        columns: ['exam_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'student_fees',
        foreignKey: {
          name: 'student_fees_exam_id_fkey',
          columns: ['exam_id'],
          references: { schema: 'public', table: 'exams', columns: ['id'] },
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
