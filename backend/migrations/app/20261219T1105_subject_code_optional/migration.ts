#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/6db5e07067a1e0bfbf663b8f6227c7f46bb4c80e99be432e22b154b2057cd4a4/contract';
import startContract from '../../snapshots/6db5e07067a1e0bfbf663b8f6227c7f46bb4c80e99be432e22b154b2057cd4a4/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/f56d74e720520ce34523ebce9051d1fd8a2acf5ad71cc5adba1c4ee9a722b861/contract';
import endContract from '../../snapshots/f56d74e720520ce34523ebce9051d1fd8a2acf5ad71cc5adba1c4ee9a722b861/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [this.dropNotNull({ schema: 'public', table: 'subjects', column: 'code' })];
  }
}

MigrationCLI.run(import.meta.url, M);
