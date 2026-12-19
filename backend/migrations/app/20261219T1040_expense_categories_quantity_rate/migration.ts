#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/be77f1bd26478513cf5e452802467c3a6f31c985df7869b5a8f3d12c1abb625a/contract';
import startContract from '../../snapshots/be77f1bd26478513cf5e452802467c3a6f31c985df7869b5a8f3d12c1abb625a/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/d979ca19254230d7f225ca02090f7c876d65331267f669284f84c0ecb3056d79/contract';
import endContract from '../../snapshots/d979ca19254230d7f225ca02090f7c876d65331267f669284f84c0ecb3056d79/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'expenses',
        constraint: 'expenses_category_check_f2df6fbc',
      }),
      this.addColumn({
        schema: 'public',
        table: 'expenses',
        column: col('quantity', 'numeric(10,2)', {
          codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 2 } },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'expenses',
        column: col('rate', 'numeric(10,4)', {
          codecRef: { codecId: 'pg/numeric@1', typeParams: { precision: 10, scale: 4 } },
        }),
      }),
      this.dropNotNull({ schema: 'public', table: 'expenses', column: 'title' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'expenses',
        constraint: 'expenses_category_check_0af188df',
        expression: sql`"category" IN ('salary', 'food', 'utility', 'maintenance', 'office', 'other', 'matbakh', 'abashon', 'owajifa', 'shikkha_unnoyon', 'onushthan', 'procharona', 'appayon', 'jatayat')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
