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
  studentId?: string;
  status?: "eaten" | "skipped" | "absent";
  q?: string;
};

export const listMealAttendance = async ({
  page,
  limit,
  date,
  mealType,
  studentId,
  status,
  q,
}: MealAttendanceListQuery) => {
  let mealPlanIds: string[] | undefined;
  if (date || mealType) {
    let plans = db.orm.public.MealPlan;
    if (date) plans = plans.where({ date });
    if (mealType) plans = plans.where({ mealType });
    mealPlanIds = (await plans.select("id").all()).map((plan) => plan.id);
  }

  let studentIds: string[] | undefined;
  if (q) {
    studentIds = (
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
  }

  let records = db.orm.public.MealAttendance;
  if (mealPlanIds)
    records = records.where((record) => record.mealPlanId.in(mealPlanIds));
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
      .orderBy((record) => record.createdAt.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    records.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

export const getMealStats = async (date: string) => {
  const plans = await db.orm.public.MealPlan.where({ date }).select("id").all();
  const planIds = plans.map((plan) => plan.id);
  if (planIds.length === 0) {
    return {
      date,
      plannedMeals: 0,
      eaten: 0,
      skipped: 0,
      absent: 0,
      totalAttendance: 0,
    };
  }
  const filter = (status: "eaten" | "skipped" | "absent") =>
    db.orm.public.MealAttendance.where((record) =>
      record.mealPlanId.in(planIds),
    ).where({ status });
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
