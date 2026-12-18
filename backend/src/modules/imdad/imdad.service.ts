import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import {
  imdadMonthlyRecordCreateSchema,
  imdadMonthlyRecordUpdateSchema,
} from "./imdad.validation.js";
import type { z } from "zod";

type ImdadTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];
type ImdadRecordCreate = z.output<typeof imdadMonthlyRecordCreateSchema>;
type ImdadRecordUpdate = z.output<typeof imdadMonthlyRecordUpdateSchema>;

const dateOnly = (value: Date | string) =>
  value instanceof Date ? value.toISOString().slice(0, 10) : value.slice(0, 10);
const monthDate = (month: string) => `${month}-01`;
const amountValue = (value: number) => value.toFixed(2);

const saveRoster = async (
  tx: ImdadTransaction,
  studentId: string,
  monthlyBudget: number,
) => {
  const budget = amountValue(monthlyBudget);
  const existing = await tx.orm.public.ImdadStudent.where({
    studentId,
  }).first();
  if (existing) {
    await tx.orm.public.ImdadStudent.where({ id: existing.id }).update({
      monthlyBudget: budget,
      isActive: true,
    });
  } else {
    await tx.orm.public.ImdadStudent.create({
      studentId,
      monthlyBudget: budget,
      isActive: true,
    });
  }
};

export const listImdadStudents = async () => {
  const [roster, imdadStudents] = await Promise.all([
    db.orm.public.ImdadStudent.all(),
    db.orm.public.Student.where({ receivesImdad: true }).all(),
  ]);
  const studentIds = roster.map((entry) => entry.studentId);
  const activeRoster = await db.orm.public.ImdadStudent.where({
    isActive: true,
  })
    .include("student", (student) =>
      student.select("id", "studentId", "name", "nameBn"),
    )
    .all();
  const listedStudentIds = new Set(studentIds);
  const legacyRows = imdadStudents
    .filter((student) => !listedStudentIds.has(student.id))
    .map((student) => ({
      id: student.id,
      studentId: student.id,
      monthlyBudget: student.imdadAmount ?? "0.00",
      isActive: true,
      isLegacy: true,
      student: {
        id: student.id,
        studentId: student.studentId,
        name: student.name,
        nameBn: student.nameBn,
      },
    }));

  return [
    ...activeRoster.map((entry) => ({ ...entry, isLegacy: false })),
    ...legacyRows,
  ].sort((a, b) =>
    (a.student?.nameBn ?? "").localeCompare(b.student?.nameBn ?? ""),
  );
};

export const addImdadStudent = async (
  studentId: string,
  monthlyBudget: number,
) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: studentId });
    if (!student) throw new AppError(404, "Student not found");
    const existing = await tx.orm.public.ImdadStudent.where({
      studentId,
    }).first();
    if (existing?.isActive) {
      throw new AppError(409, "Student is already on the Imdad roster");
    }

    await saveRoster(tx, studentId, monthlyBudget);
    await tx.orm.public.Student.where({ id: studentId }).update({
      receivesImdad: true,
      imdadAmount: amountValue(monthlyBudget),
    });
    return tx.orm.public.ImdadStudent.where({ studentId }).first();
  });

export const updateImdadStudent = async (
  studentId: string,
  monthlyBudget: number,
) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: studentId });
    if (!student) throw new AppError(404, "Student not found");

    await saveRoster(tx, studentId, monthlyBudget);
    await tx.orm.public.Student.where({ id: studentId }).update({
      receivesImdad: true,
      imdadAmount: amountValue(monthlyBudget),
    });
    return tx.orm.public.ImdadStudent.where({ studentId }).first();
  });

export const removeImdadStudent = async (studentId: string) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: studentId });
    if (!student) throw new AppError(404, "Student not found");
    const roster = await tx.orm.public.ImdadStudent.where({
      studentId,
    }).first();
    if (roster?.isActive) {
      await tx.orm.public.ImdadStudent.where({ id: roster.id }).update({
        isActive: false,
      });
    }
    await tx.orm.public.Student.where({ id: studentId }).update({
      receivesImdad: false,
      imdadAmount: null,
    });
  });

export const imdadMonthlyRecordService = {
  ...createCrudService("ImdadMonthlyRecord"),
  async create(data: Record<string, unknown>) {
    return createImdadMonthlyRecord(
      imdadMonthlyRecordCreateSchema.parse(data),
    );
  },
  async update(id: string, data: Record<string, unknown>) {
    return updateImdadMonthlyRecord(
      id,
      imdadMonthlyRecordUpdateSchema.parse(data),
    );
  },
};

const createImdadMonthlyRecord = (input: ImdadRecordCreate) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: input.studentId });
    if (!student) throw new AppError(404, "Student not found");

    let roster = await tx.orm.public.ImdadStudent.where({
      studentId: input.studentId,
      isActive: true,
    }).first();
    if (!roster && student.receivesImdad) {
      await saveRoster(
        tx,
        input.studentId,
        Number(student.imdadAmount ?? 0),
      );
      roster = await tx.orm.public.ImdadStudent.where({
        studentId: input.studentId,
        isActive: true,
      }).first();
    }
    if (!roster) {
      throw new AppError(409, "Add the student to the active Imdad roster first");
    }

    const selectedMonth = monthDate(input.month);
    const existing = await tx.orm.public.ImdadMonthlyRecord.where({
      studentId: input.studentId,
      month: selectedMonth,
    }).first();
    if (existing) {
      throw new AppError(409, "An Imdad record already exists for this student and month");
    }

    return tx.orm.public.ImdadMonthlyRecord.create({
      studentId: input.studentId,
      month: selectedMonth,
      budgetAmount: amountValue(input.budgetAmount),
      amountReceived: amountValue(input.amountReceived),
      receivedDate: dateOnly(input.receivedDate),
      extraCostAmount: amountValue(input.extraCostAmount),
      extraCostNote: input.extraCostNote ?? null,
    });
  });

const updateImdadMonthlyRecord = (
  id: string,
  input: ImdadRecordUpdate,
) =>
  db.transaction(async (tx) => {
    const existing = await tx.orm.public.ImdadMonthlyRecord.first({ id });
    if (!existing) throw new AppError(404, "Imdad record not found");

    const studentId = input.studentId ?? existing.studentId;
    const month = input.month
      ? monthDate(input.month)
      : dateOnly(existing.month);
    if (studentId !== existing.studentId) {
      const roster = await tx.orm.public.ImdadStudent.where({
        studentId,
        isActive: true,
      }).first();
      if (!roster) {
        throw new AppError(409, "Add the student to the active Imdad roster first");
      }
    }
    if (studentId !== existing.studentId || month !== dateOnly(existing.month)) {
      const conflict = await tx.orm.public.ImdadMonthlyRecord.where({
        studentId,
        month,
      }).first();
      if (conflict && conflict.id !== id) {
        throw new AppError(409, "An Imdad record already exists for this student and month");
      }
    }

    await tx.orm.public.ImdadMonthlyRecord.where({ id }).update({
      studentId: input.studentId,
      month: input.month ? month : undefined,
      budgetAmount:
        input.budgetAmount === undefined
          ? undefined
          : amountValue(input.budgetAmount),
      amountReceived:
        input.amountReceived === undefined
          ? undefined
          : amountValue(input.amountReceived),
      receivedDate:
        input.receivedDate === undefined
          ? undefined
          : dateOnly(input.receivedDate),
      extraCostAmount:
        input.extraCostAmount === undefined
          ? undefined
          : amountValue(input.extraCostAmount),
      extraCostNote: input.extraCostNote,
    });
    return tx.orm.public.ImdadMonthlyRecord.first({ id });
  });
