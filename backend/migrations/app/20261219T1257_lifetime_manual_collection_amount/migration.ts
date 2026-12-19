#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/616b488a2ab1d0148a9ad69f41d49203dd9f0460ec5d48d555681060e89c1795/contract';
import endContract from '../../snapshots/616b488a2ab1d0148a9ad69f41d49203dd9f0460ec5d48d555681060e89c1795/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/bd9ad7360a77d611bfb8da7c6609dd67835bc916e85389df6747e4d924e0b5ef/contract';
import startContract from '../../snapshots/bd9ad7360a77d611bfb8da7c6609dd67835bc916e85389df6747e4d924e0b5ef/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropNotNull({
        schema: 'public',
        table: 'lifetime_member_contributions',
        column: 'amount',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
