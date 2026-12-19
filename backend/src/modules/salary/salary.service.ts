import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import { salaryCreateSchema, salaryUpdateSchema } from "./salary.validation.js";

type SalaryCreate = z.output<typeof salaryCreateSchema>;
type SalaryUpdate = z.output<typeof salaryUpdateSchema>;

const amount = (value: number) => value.toFixed(2);
const dateOnly = (value: Date | string) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);

export const listSalaries = async (type?: "teacher" | "staff") => {
  let records = db.orm.public.SalaryPayment;
  if (type) records = records.where({ recipientType: type });

  return records
    .include("teacher", (teacher) =>
      teacher.select("id", "teacherId", "name", "nameBn", "designation", "salary"),
    )
    .include("staff", (staff) =>
      staff.select("id", "name", "designation", "salary"),
    )
    .orderBy((record) => record.salaryMonth.desc())
    .all();
};

export const getSalary = async (id: string) => {
  const record = await db.orm.public.SalaryPayment.where({ id })
    .include("teacher", (teacher) =>
      teacher.select("id", "teacherId", "name", "nameBn", "designation", "salary"),
    )
    .include("staff", (staff) =>
      staff.select("id", "name", "designation", "salary"),
    )
    .first();
  if (!record) throw new AppError(404, "Salary record not found");
  return record;
};

const calculate = (input: SalaryCreate) => {
  const baseSalary = input.baseSalary;
  const deductions = input.recipientType === "teacher" ? input.deductions : 0;
  const extraDutyAllowance =
    input.recipientType === "teacher" ? input.extraDutyAllowance : 0;
  const bonus = input.recipientType === "teacher" ? input.bonus : 0;
  const previousDue = input.previousDue;
  const totalPayable =
    input.recipientType === "teacher"
      ? baseSalary - deductions + extraDutyAllowance + bonus + previousDue
      : baseSalary + previousDue;
  const totalPaid = input.totalPaid;
  const balance = Math.max(totalPayable - totalPaid, 0);
  return { totalPayable, totalPaid, balance };
};

const validateRecipient = async (
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  input: SalaryCreate,
) => {
  if (input.recipientType === "teacher") {
    const teacher = await tx.orm.public.Teacher.first({ id: input.teacherId! });
    if (!teacher) throw new AppError(404, "Teacher not found");
  } else {
    const staff = await tx.orm.public.Staff.first({ id: input.staffId! });
    if (!staff) throw new AppError(404, "Staff not found");
  }
};

export const createSalary = (input: SalaryCreate) =>
  db.transaction(async (tx) => {
    await validateRecipient(tx, input);
    const existing = await tx.orm.public.SalaryPayment.where({
      recipientType: input.recipientType,
      salaryMonth: input.salaryMonth,
      ...(input.recipientType === "teacher"
        ? { teacherId: input.teacherId }
        : { staffId: input.staffId }),
    }).first();
    if (existing) {
      throw new AppError(409, "A salary record already exists for this person and month");
    }

    const totals = calculate(input);
    return tx.orm.public.SalaryPayment.create({
      recipientType: input.recipientType,
      teacherId: input.recipientType === "teacher" ? input.teacherId : null,
      staffId: input.recipientType === "staff" ? input.staffId : null,
      salaryMonth: input.salaryMonth,
      paymentDate: dateOnly(input.paymentDate),
      baseSalary: amount(input.baseSalary),
      dailySalaryRate:
        input.dailySalaryRate == null
          ? null
          : amount(input.dailySalaryRate),
      deductions: amount(input.deductions),
      extraDutyAllowance: amount(input.extraDutyAllowance),
      bonus: amount(input.bonus),
      previousDue: amount(input.previousDue),
      totalPayable: amount(totals.totalPayable),
      totalPaid: amount(totals.totalPaid),
      balance: amount(totals.balance),
      paymentMethod: input.paymentMethod,
      voucherNumber: input.voucherNumber?.trim() || null,
      remarks: input.remarks ?? null,
    });
  });

export const updateSalary = (id: string, input: SalaryUpdate) =>
  db.transaction(async (tx) => {
    const existing = await tx.orm.public.SalaryPayment.first({ id });
    if (!existing) throw new AppError(404, "Salary record not found");
    const merged: SalaryCreate = {
      ...({
        recipientType: existing.recipientType,
        teacherId: existing.teacherId,
        staffId: existing.staffId,
        salaryMonth: existing.salaryMonth,
        paymentDate: new Date(dateOnly(existing.paymentDate)),
        baseSalary: Number(existing.baseSalary),
        dailySalaryRate:
          existing.dailySalaryRate == null
            ? null
            : Number(existing.dailySalaryRate),
        deductions: Number(existing.deductions),
        extraDutyAllowance: Number(existing.extraDutyAllowance),
        bonus: Number(existing.bonus),
        previousDue: Number(existing.previousDue),
        totalPaid: Number(existing.totalPaid),
        paymentMethod: existing.paymentMethod,
        voucherNumber: existing.voucherNumber,
        remarks: existing.remarks,
      } satisfies SalaryCreate),
      ...input,
      paymentDate:
        input.paymentDate instanceof Date
          ? input.paymentDate
          : input.paymentDate
            ? new Date(input.paymentDate)
            : new Date(dateOnly(existing.paymentDate)),
    };
    await validateRecipient(tx, merged);
    const conflict = await tx.orm.public.SalaryPayment.where({
      recipientType: merged.recipientType,
      salaryMonth: merged.salaryMonth,
      ...(merged.recipientType === "teacher"
        ? { teacherId: merged.teacherId }
        : { staffId: merged.staffId }),
    }).first();
    if (conflict && conflict.id !== id) {
      throw new AppError(409, "A salary record already exists for this person and month");
    }
    const totals = calculate(merged);
    await tx.orm.public.SalaryPayment.where({ id }).update({
      recipientType: merged.recipientType,
      teacherId: merged.recipientType === "teacher" ? merged.teacherId : null,
      staffId: merged.recipientType === "staff" ? merged.staffId : null,
      salaryMonth: merged.salaryMonth,
      paymentDate: dateOnly(merged.paymentDate),
      baseSalary: amount(merged.baseSalary),
      dailySalaryRate:
        merged.dailySalaryRate == null ? null : amount(merged.dailySalaryRate),
      deductions: amount(merged.deductions),
      extraDutyAllowance: amount(merged.extraDutyAllowance),
      bonus: amount(merged.bonus),
      previousDue: amount(merged.previousDue),
      totalPayable: amount(totals.totalPayable),
      totalPaid: amount(totals.totalPaid),
      balance: amount(totals.balance),
      paymentMethod: merged.paymentMethod,
      voucherNumber: merged.voucherNumber?.trim() || null,
      remarks: merged.remarks ?? null,
    });
    return getSalary(id);
  });

export const deleteSalary = async (id: string) => {
  const existing = await db.orm.public.SalaryPayment.first({ id });
  if (!existing) throw new AppError(404, "Salary record not found");
  await db.orm.public.SalaryPayment.where({ id }).delete();
};
