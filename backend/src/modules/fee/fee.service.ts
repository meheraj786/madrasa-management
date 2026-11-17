import { createCrudService } from "../../common/crud";
import { AppError } from "../../middlewares/errorHandler";
import { db } from "../../prisma/db";
import type { z } from "zod";
import type { feeCollectionCreateSchema } from "./fee.validation";

export const feeStructureService = createCrudService("FeeStructure");
export const studentFeeService = createCrudService("StudentFee");
export const feePaymentService = createCrudService("FeePayment");

type FeeCollection = z.output<typeof feeCollectionCreateSchema>;

const getStatus = (total: number, paid: number) =>
  paid >= total ? "paid" : paid > 0 ? "partial" : "pending";

export const collectFee = async (input: FeeCollection) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: input.studentId });
    if (!student || student.classId !== input.classId) {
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
      if (input.feeType === "monthly" || input.feeType === "exam") {
        const existingFees = await tx.orm.public.StudentFee.where({
          studentId: input.studentId,
          feeType: input.feeType,
        }).all();
        const duplicate = existingFees.some((fee) =>
          input.feeType === "monthly"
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
        dueDate: input.dueDate.toISOString().slice(0, 10),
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

    const feeStudent = await tx.orm.public.Student.first({
      id: studentFee.studentId,
    });
    if (!feeStudent || feeStudent.classId !== input.classId) {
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
