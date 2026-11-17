#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/c3caf70b171a9a3b1951b94d56e863c137248355f1e00b2b4aa50d45aa2e33ab/contract';
import endContract from '../../snapshots/c3caf70b171a9a3b1951b94d56e863c137248355f1e00b2b4aa50d45aa2e33ab/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/db47ec3c0e6f257f083687e05bfe9282b17948ac52931240e9e3cae98b889202/contract';
import startContract from '../../snapshots/db47ec3c0e6f257f083687e05bfe9282b17948ac52931240e9e3cae98b889202/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'exam_results',
        column: col('status', 'text', {
          notNull: true,
          default: lit('graded'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'exams',
        column: col('is_cancelled', 'bool', {
          notNull: true,
          default: lit(false),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
