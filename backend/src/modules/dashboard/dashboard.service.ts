import { db } from "../../prisma/db.js";

export const getDashboardSummary = async () => {
  const [students, teachers, classes, pendingFees, donations, expenses] =
    await Promise.all([
      db.orm.public.Student.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
      db.orm.public.Teacher.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
      db.orm.public.Class.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
      db.orm.public.StudentFee.where({ status: "pending" }).aggregate(
        (aggregate) => ({ total: aggregate.count() }),
      ),
      db.orm.public.Donation.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
      db.orm.public.Expense.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
    ]);

  return {
    students: students.total,
    teachers: teachers.total,
    classes: classes.total,
    pendingFees: pendingFees.total,
    donations: donations.total,
    expenses: expenses.total,
  };
};
