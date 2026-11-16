import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud";
import { db } from "../../prisma/db";

export const mealPlanService = createCrudService("MealPlan");
export const mealAttendanceService = createCrudService("MealAttendance");

type MealPlanListQuery = {
  page: number;
  limit: number;
  date?: string;
  mealType?: "breakfast" | "lunch" | "dinner";
};

const mealPlanCollection = (
  filters: Omit<MealPlanListQuery, "page" | "limit">,
) => {
  let plans = db.orm.public.MealPlan;
  if (filters.date) plans = plans.where({ date: filters.date });
  if (filters.mealType) plans = plans.where({ mealType: filters.mealType });
  return plans;
};

export const listMealPlans = async ({
  page,
  limit,
  ...filters
}: MealPlanListQuery) => {
  const plans = mealPlanCollection(filters);
  const [data, aggregate] = await Promise.all([
    plans
      .include("mealAttendances", (attendance) =>
        attendance.combine({
          eaten: attendance.where({ status: "eaten" }).count(),
          skipped: attendance.where({ status: "skipped" }).count(),
          absent: attendance.where({ status: "absent" }).count(),
        }),
      )
      .orderBy((plan) => plan.date.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    plans.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

type MealAttendanceListQuery = {
  page: number;
  limit: number;
  date?: string;
  mealType?: "breakfast" | "lunch" | "dinner";
  classId?: string;
  studentId?: string;
  status?: "eaten" | "skipped" | "absent";
  q?: string;
};

export const listMealAttendance = async ({
  page,
  limit,
  date,
  mealType,
  classId,
  studentId,
  status,
  q,
}: MealAttendanceListQuery) => {
  let studentIds: string[] | undefined;
  if (classId) {
    studentIds = (
      await db.orm.public.Student.where({ classId }).select("id").all()
    ).map((student) => student.id);
  }
  if (q) {
    const matchingStudentIds = (
      await db.orm.public.Student.where((student) =>
        or(
          student.name.ilike(`%${q}%`),
          student.nameBn.ilike(`%${q}%`),
          student.studentId.ilike(`%${q}%`),
        ),
      )
        .select("id")
        .all()
    ).map((student) => student.id);
    studentIds = studentIds
      ? studentIds.filter((id) => matchingStudentIds.includes(id))
      : matchingStudentIds;
  }

  let records = db.orm.public.MealAttendance;
  if (date) records = records.where({ date });
  if (mealType) records = records.where({ mealType });
  if (studentId) records = records.where({ studentId });
  if (status) records = records.where({ status });
  if (studentIds)
    records = records.where((record) => record.studentId.in(studentIds));

  const [data, aggregate] = await Promise.all([
    records
      .include("student", (student) =>
        student.select("id", "studentId", "name", "nameBn", "classId"),
      )
      .include("mealPlan", (plan) =>
        plan.select("id", "date", "mealType", "menu"),
      )
      .orderBy((record) => record.date.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    records.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

export const getMealStats = async (date: string) => {
  const plans = await db.orm.public.MealPlan.where({ date }).select("id").all();
  const filter = (status: "eaten" | "skipped" | "absent") =>
    db.orm.public.MealAttendance.where({ date, status });
  const [eaten, skipped, absent] = await Promise.all([
    filter("eaten").aggregate((result) => ({ total: result.count() })),
    filter("skipped").aggregate((result) => ({ total: result.count() })),
    filter("absent").aggregate((result) => ({ total: result.count() })),
  ]);
  return {
    date,
    plannedMeals: plans.length,
    eaten: eaten.total,
    skipped: skipped.total,
    absent: absent.total,
    totalAttendance: eaten.total + skipped.total + absent.total,
  };
};
