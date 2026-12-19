#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/cf49dc809b32ddc498d7132f2e1254aa0ed0f251436ba0974d2a1496d411b0e5/contract';
import endContract from '../../snapshots/cf49dc809b32ddc498d7132f2e1254aa0ed0f251436ba0974d2a1496d411b0e5/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/f56d74e720520ce34523ebce9051d1fd8a2acf5ad71cc5adba1c4ee9a722b861/contract';
import startContract from '../../snapshots/f56d74e720520ce34523ebce9051d1fd8a2acf5ad71cc5adba1c4ee9a722b861/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'donations',
        column: col('receipt_book_number', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
