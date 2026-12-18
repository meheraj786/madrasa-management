import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import type { feeCollectionCreateSchema } from "./fee.validation.js";

export const feeStructureService = createCrudService("FeeStructure");
const baseStudentFeeService = createCrudService("StudentFee");
const baseFeePaymentService = createCrudService("FeePayment");

type FeeCollection = z.output<typeof feeCollectionCreateSchema>;
type FeeTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const isStudentEnrolled = async (
  tx: FeeTransaction,
  studentId: string,
  classId: string,
) => {
  const student = await tx.orm.public.Student.first({ id: studentId });
  if (!student) return false;
  if (student.classId === classId) return true;
  return Boolean(
    await tx.orm.public.StudentEnrollment.where({
      studentId,
      classId,
    }).first(),
  );
};

const getStatus = (total: number, paid: number) =>
  paid >= total ? "paid" : paid > 0 ? "partial" : "pending";

const getFeeRecordStatus = (
  total: number,
  paid: number,
  dueDate: Date | string,
) => {
  if (paid >= total) return "paid";
  if (paid > 0) return "partial";
  const date =
    dueDate instanceof Date ? dueDate.toISOString().slice(0, 10) : dueDate.slice(0, 10);
  return date < new Date().toISOString().slice(0, 10) ? "overdue" : "pending";
};

const syncFeeStatus = async (tx: FeeTransaction, studentFeeId: string) => {
  const fee = await tx.orm.public.StudentFee.first({ id: studentFeeId });
  if (!fee) throw new AppError(404, "The related student fee was not found");
  const payments = await tx.orm.public.FeePayment.where({ studentFeeId }).all();
  const paid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const status = getFeeRecordStatus(Number(fee.amount), paid, fee.dueDate);
  await tx.orm.public.StudentFee.where({ id: studentFeeId }).update({ status });
};

export const studentFeeService = {
  ...baseStudentFeeService,
  async update(id: string, data: Record<string, unknown>) {
    return db.transaction(async (tx) => {
      const fee = await tx.orm.public.StudentFee.first({ id });
      if (!fee) throw new AppError(404, "Record not found");
      const payments = await tx.orm.public.FeePayment.where({
        studentFeeId: id,
      }).all();
      const paid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
      const amount = Number(data.amount ?? fee.amount);
      if (paid > amount) {
        throw new AppError(400, "The fee amount cannot be less than the amount already paid");
      }
      const dueDate = (data.dueDate ?? fee.dueDate) as Date | string;
      await tx.orm.public.StudentFee.where({ id }).update({
        ...data,
        status: getFeeRecordStatus(amount, paid, dueDate),
      });
      return tx.orm.public.StudentFee.first({ id });
    });
  },
  async remove(id: string) {
    return db.transaction(async (tx) => {
      const fee = await tx.orm.public.StudentFee.first({ id });
      if (!fee) throw new AppError(404, "Record not found");
      const payments = await tx.orm.public.FeePayment.where({
        studentFeeId: id,
      }).all();
      if (payments.length > 0) {
        throw new AppError(
          409,
          "Delete the fee's payment records before deleting this fee",
        );
      }
      await tx.orm.public.StudentFee.where({ id }).delete();
      return fee;
    });
  },
};

export const feePaymentService = {
  ...baseFeePaymentService,
  async update(id: string, data: Record<string, unknown>) {
    return db.transaction(async (tx) => {
      const payment = await tx.orm.public.FeePayment.first({ id });
      if (!payment) throw new AppError(404, "Record not found");
      if (
        data.studentFeeId &&
        data.studentFeeId !== payment.studentFeeId
      ) {
        throw new AppError(400, "A payment cannot be moved to another fee");
      }
      const fee = await tx.orm.public.StudentFee.first({
        id: payment.studentFeeId,
      });
      if (!fee) throw new AppError(404, "The related student fee was not found");
      const payments = await tx.orm.public.FeePayment.where({
        studentFeeId: payment.studentFeeId,
      }).all();
      const totalPaid = payments.reduce(
        (sum, record) =>
          sum +
          Number(
            record.id === id ? (data.amount ?? record.amount) : record.amount,
          ),
        0,
      );
      if (totalPaid > Number(fee.amount)) {
        throw new AppError(400, "Payments cannot exceed the total fee");
      }
      await tx.orm.public.FeePayment.where({ id }).update(data);
      await syncFeeStatus(tx, payment.studentFeeId);
      return tx.orm.public.FeePayment.first({ id });
    });
  },
  async remove(id: string) {
    return db.transaction(async (tx) => {
      const payment = await tx.orm.public.FeePayment.first({ id });
      if (!payment) throw new AppError(404, "Record not found");
      await tx.orm.public.FeePayment.where({ id }).delete();
      await syncFeeStatus(tx, payment.studentFeeId);
      return payment;
    });
  },
};
export const collectFee = async (input: FeeCollection) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: input.studentId });
    if (
      !student ||
      !(await isStudentEnrolled(tx, input.studentId, input.classId))
    ) {
      throw new AppError(400, "The selected student does not belong to this class");
    }

    const addPayment = async (studentFeeId: string, amount: number) => {
      if (amount <= 0) return null;
      if (!input.paymentMethod) {
        throw new AppError(400, "A payment method is required");
      }
      return tx.orm.public.FeePayment.create({
        studentFeeId,
        amount: amount.toFixed(2),
        paymentMethod: input.paymentMethod,
        transactionId: input.transactionId ?? null,
        ...(input.paidAt ? { paidAt: input.paidAt } : {}),
        remarks: input.remarks ?? null,
      });
    };

    if (input.mode === "new") {
      if (
        input.feeType === "monthly" ||
        input.feeType === "hostel" ||
        input.feeType === "exam"
      ) {
        const existingFees = await tx.orm.public.StudentFee.where({
          studentId: input.studentId,
          feeType: input.feeType,
        }).all();
        const duplicate = existingFees.some((fee) =>
          input.feeType === "monthly" || input.feeType === "hostel"
            ? fee.feeMonth === input.feeMonth
            : fee.examId === input.examId,
        );
        if (duplicate) {
          throw new AppError(
            409,
            "A fee for the selected month or exam is already recorded",
          );
        }
      }

      if (input.feeType === "exam" && input.examId) {
        const exam = await tx.orm.public.Exam.first({ id: input.examId });
        if (!exam || exam.classId !== input.classId || exam.isCancelled) {
          throw new AppError(400, "Select an active exam for the selected class");
        }
      }

      const studentFee = await tx.orm.public.StudentFee.create({
        studentId: input.studentId,
        feeStructureId: null,
        feeType: input.feeType,
        feeMonth: input.feeMonth ?? null,
        examId: input.examId ?? null,
        amount: input.amount.toFixed(2),
        dueDate: (input.dueDate ?? input.paidAt ?? new Date())
          .toISOString()
          .slice(0, 10),
        status: getStatus(input.amount, input.paidAmount),
      });
      const payment = await addPayment(studentFee.id, input.paidAmount);
      return { studentFee, payment };
    }

    const studentFee = await tx.orm.public.StudentFee.first({
      id: input.studentFeeId,
    });
    if (!studentFee || studentFee.studentId !== input.studentId) {
      throw new AppError(404, "The selected student fee was not found");
    }

    if (
      !(await isStudentEnrolled(tx, studentFee.studentId, input.classId))
    ) {
      throw new AppError(400, "The selected fee does not belong to this class");
    }

    const payments = await tx.orm.public.FeePayment.where({
      studentFeeId: studentFee.id,
    }).all();
    const paid = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
    const balance =
      studentFee.status === "paid" && paid === 0
        ? 0
        : Number(studentFee.amount) - paid;
    if (input.paidAmount > balance) {
      throw new AppError(400, "Payment cannot exceed the outstanding balance");
    }

    const payment = await addPayment(studentFee.id, input.paidAmount);
    const status = getStatus(Number(studentFee.amount), paid + input.paidAmount);
    await tx.orm.public.StudentFee.where({ id: studentFee.id }).update({ status });
    const updatedFee = await tx.orm.public.StudentFee.first({
      id: studentFee.id,
    });
    return { studentFee: updatedFee, payment };
  });
