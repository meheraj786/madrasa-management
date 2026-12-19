import { randomUUID } from "node:crypto";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import {
  lifetimeMemberCollectionSchema,
  lifetimeMemberCreateSchema,
  lifetimeMemberUpdateSchema,
} from "./lifetime-member.validation.js";
import type { z } from "zod";

type LifetimeMemberTransaction = Parameters<
  Parameters<typeof db.transaction>[0]
>[0];
type CollectionInput = z.output<typeof lifetimeMemberCollectionSchema>;
type MemberCreate = z.output<typeof lifetimeMemberCreateSchema>;

const memberCrudService = createCrudService("LifetimeMember");
const dhakaDateParts = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
const dhakaDate = (date: Date) => {
  const parts = dhakaDateParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};
const dateOnly = (value: Date) => value.toISOString().slice(0, 10);
const dateValue = (value: Date | string) =>
  value instanceof Date ? dateOnly(value) : value.slice(0, 10);
const paymentAmount = (value: number) => value.toFixed(2);
const getMemberStartMonth = (member: MemberCreate | {
  joiningDate: Date | string;
  countFromJanuary: boolean;
}) => {
  const joiningDate = new Date(member.joiningDate);
  const year = joiningDate.getUTCFullYear();
  const month = member.countFromJanuary
    ? 1
    : joiningDate.getUTCMonth() + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
};

export const lifetimeMemberService = {
  ...memberCrudService,
  async list() {
    return db.orm.public.LifetimeMember
      .include("contributions", (contributions) =>
        contributions.orderBy((record) => record.month.asc()),
      )
      .orderBy((member) => member.memberNumber.asc())
      .all();
  },
  async listCollections() {
    return db.orm.public.LifetimeMemberCollection
      .include("member", (member) =>
        member.select("id", "memberNumber", "name", "mobile"),
      )
      .include("contributions", (contributions) =>
        contributions.orderBy((record) => record.month.asc()),
      )
      .orderBy((collection) => collection.receivedAt.desc())
      .all();
  },
  async update(id: string, rawInput: Record<string, unknown>) {
    const input = lifetimeMemberUpdateSchema.parse(rawInput);
    const existing = await db.orm.public.LifetimeMember.first({ id });
    if (!existing) throw new AppError(404, "Record not found");
    const contributions = await db.orm.public.LifetimeMemberContribution.where({
      memberId: id,
    }).all();
    if (
      contributions.length &&
      ((input.annualMinimum !== undefined &&
        Number(input.annualMinimum) !== Number(existing.annualMinimum)) ||
        (input.joiningDate !== undefined &&
          dateValue(input.joiningDate) !== dateValue(existing.joiningDate)) ||
        (input.countFromJanuary !== undefined &&
          input.countFromJanuary !== existing.countFromJanuary))
    ) {
      throw new AppError(
        409,
        "Annual minimum and due start settings cannot change after contributions are recorded",
      );
    }
    return memberCrudService.update(id, input);
  },
  async remove(id: string) {
    const contributions = await db.orm.public.LifetimeMemberContribution.where({
      memberId: id,
    }).all();
    if (contributions.length) {
      throw new AppError(
        409,
        "Members with contribution history cannot be deleted",
      );
    }
    return memberCrudService.remove(id);
  },
};

export const collectLifetimeMemberContributions = (
  rawInput: unknown,
) => {
  const input = lifetimeMemberCollectionSchema.parse(rawInput);
  return db.transaction((tx) => createContributions(tx, input));
};

const createContributions = async (
  tx: LifetimeMemberTransaction,
  input: CollectionInput,
) => {
  const member = await tx.orm.public.LifetimeMember.first({
    id: input.memberId,
  });
  if (!member) throw new AppError(404, "Lifetime member not found");

  const today = dhakaDate(new Date());
  if (dateOnly(input.receivedAt) > today) {
    throw new AppError(400, "Contribution date cannot be in the future");
  }
  const maximumContributionMonth = `${Number(today.slice(0, 4)) + 1}-12`;
  const startMonth = getMemberStartMonth(member);
  const duplicateMonths = new Set(
    (
      await tx.orm.public.LifetimeMemberContribution.where({
        memberId: input.memberId,
      }).all()
    ).map((record) => record.month),
  );
  const invalidMonth = input.months.find(
    (month) =>
      month < startMonth ||
      month > maximumContributionMonth ||
      duplicateMonths.has(month),
  );
  if (invalidMonth) {
    throw new AppError(
      409,
      `Contribution month ${invalidMonth} is not an unpaid due month`,
    );
  }

  const collection = await tx.orm.public.LifetimeMemberCollection.create({
    invoiceNumber: `LM-${dateOnly(input.receivedAt).replaceAll("-", "")}-${randomUUID().toUpperCase()}`,
    memberId: input.memberId,
    totalAmount: paymentAmount(input.totalAmount),
    receivedAt: dateOnly(input.receivedAt),
    paymentMethod: input.paymentMethod,
    remarks: input.remarks ?? null,
  });
  const contributions = [];
  for (const month of input.months) {
    contributions.push(
      await tx.orm.public.LifetimeMemberContribution.create({
        memberId: input.memberId,
        collectionId: collection.id,
        month,
        amount: null,
        receivedAt: dateOnly(input.receivedAt),
        paymentMethod: input.paymentMethod,
        remarks: input.remarks ?? null,
      }),
    );
  }
  return {
    collection,
    contributions,
    totalReceived: paymentAmount(input.totalAmount),
  };
};
