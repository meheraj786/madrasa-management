#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/35ec142e01fd4dea03576a783b14e8b5a3b380344d50698b1d749b62df68c045/contract';
import startContract from '../../snapshots/35ec142e01fd4dea03576a783b14e8b5a3b380344d50698b1d749b62df68c045/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/42c1f47352759d625c141978b020517890307c1c936553d697fe0cc8350accb9/contract';
import endContract from '../../snapshots/42c1f47352759d625c141978b020517890307c1c936553d697fe0cc8350accb9/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'expenses',
        column: col('salary_month', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'expenses',
        column: col('teacher_id', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
      }),
      this.createIndex({
        schema: 'public',
        table: 'expenses',
        index: 'expenses_teacher_id_idx_ae9f106d',
        columns: ['teacher_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'expenses',
        foreignKey: {
          name: 'expenses_teacher_id_fkey',
          columns: ['teacher_id'],
          references: { schema: 'public', table: 'teachers', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
