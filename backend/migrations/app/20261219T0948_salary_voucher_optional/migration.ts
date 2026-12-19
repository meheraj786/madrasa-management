#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9b9ddff7e4bcd04546204cc060004993d746d9de74816c1f87ae3dd3eaac2961/contract';
import startContract from '../../snapshots/9b9ddff7e4bcd04546204cc060004993d746d9de74816c1f87ae3dd3eaac2961/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/be77f1bd26478513cf5e452802467c3a6f31c985df7869b5a8f3d12c1abb625a/contract';
import endContract from '../../snapshots/be77f1bd26478513cf5e452802467c3a6f31c985df7869b5a8f3d12c1abb625a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropNotNull({ schema: 'public', table: 'salary_payments', column: 'voucher_number' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
