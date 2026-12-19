#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/6db5e07067a1e0bfbf663b8f6227c7f46bb4c80e99be432e22b154b2057cd4a4/contract';
import endContract from '../../snapshots/6db5e07067a1e0bfbf663b8f6227c7f46bb4c80e99be432e22b154b2057cd4a4/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d979ca19254230d7f225ca02090f7c876d65331267f669284f84c0ecb3056d79/contract';
import startContract from '../../snapshots/d979ca19254230d7f225ca02090f7c876d65331267f669284f84c0ecb3056d79/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'subjects',
        constraint: 'subjects_type_check_0a13de9f',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'subjects',
        constraint: 'subjects_type_check_95bb380d',
        expression: sql`"type" IN ('general', 'islamic', 'hifz', 'quran', 'akaid', 'masayel', 'sirat', 'ferake_batila', 'dua', 'bishoy_vittik_taleem', 'tajbid_mashk', 'darse_quran', 'bishoy_vittik_muhajra')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
