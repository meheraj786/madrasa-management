#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/5b6e37fe4ca2874c027269f231bcecd0495e7d9d56ed831209b1b2bfd5eeb849/contract';
import endContract from '../../snapshots/5b6e37fe4ca2874c027269f231bcecd0495e7d9d56ed831209b1b2bfd5eeb849/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/d17e7dd0544522e11428f60410d273a71d68e71cf527f58c78c0551ffe0a7c4b/contract';
import startContract from '../../snapshots/d17e7dd0544522e11428f60410d273a71d68e71cf527f58c78c0551ffe0a7c4b/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropCheckConstraint({
        schema: 'public',
        table: 'donations',
        constraint: 'donations_donation_type_check_3fd86b08',
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'donations',
        constraint: 'donations_donation_type_check_a7610a0d',
        expression: sql`"donation_type" IN ('zakat', 'sadaqah', 'lillah', 'construction', 'general', 'member_fee')`,
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
