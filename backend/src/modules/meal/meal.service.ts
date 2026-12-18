import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import type {
  dailyMealAttendanceSaveSchema,
} from "./meal.validation.js";

export const mealAttendanceService = createCrudService("MealAttendance");

type DailyMealAttendanceSave = z.output<typeof dailyMealAttendanceSaveSchema>;
type MealStatus = "eaten" | "skipped" | "absent";
const mealTypes = ["breakfast", "lunch", "dinner"] as const;

export const getDailyMealAttendance = async (
  date: string,
  classId?: string | null,
) => {
  let students = db.orm.public.Student.where({
    isActive: true,
    residentialType: "residential",
  });
  let classEnrollments: {
    studentId: string;
    classId: string;
    rollNumber: string;
  }[] = [];
  if (classId) {
    classEnrollments = await db.orm.public.StudentEnrollment.where({
      classId,
    }).all();
    const legacy = await db.orm.public.Student.where({ classId })
      .select("id")
      .all();
    const classStudentIds = [
      ...new Set([
        ...classEnrollments.map((enrollment) => enrollment.studentId),
        ...legacy.map((student) => student.id),
      ]),
    ];
    if (classStudentIds.length === 0) return [];
    students = students.where((student) => student.id.in(classStudentIds));
  }

  const roster = await students
    .all();
  if (roster.length === 0) return [];
  const enrollmentByStudentId = new Map(
    classEnrollments.map((enrollment) => [enrollment.studentId, enrollment]),
  );

  const studentIds = roster.map((student) => student.id);
  const records = await db.orm.public.MealAttendance.where({ date })
    .where((record) => record.studentId.in(studentIds))
    .all();
  const statusByStudent = new Map<
    string,
    Partial<Record<(typeof mealTypes)[number], MealStatus>>
  >();
  for (const record of records) {
    const statuses = statusByStudent.get(record.studentId) ?? {};
    statuses[record.mealType] = record.status;
    statusByStudent.set(record.studentId, statuses);
  }

  return roster.map((student) => {
    const statuses = statusByStudent.get(student.id) ?? {};
    return {
      studentId: student.id,
      studentCode: student.studentId,
      name: student.name,
      nameBn: student.nameBn,
      classId:
        enrollmentByStudentId.get(student.id)?.classId ?? student.classId,
      rollNumber:
        enrollmentByStudentId.get(student.id)?.rollNumber ??
        student.rollNumber ??
        "—",
      breakfast: statuses.breakfast ?? null,
      lunch: statuses.lunch ?? null,
      dinner: statuses.dinner ?? null,
    };
  });
};

export const saveDailyMealAttendance = (input: DailyMealAttendanceSave) =>
  db.transaction(async (tx) => {
    let students = tx.orm.public.Student.where({
      isActive: true,
      residentialType: "residential",
    });
    if (input.classId) {
      const enrollments = await tx.orm.public.StudentEnrollment.where({
        classId: input.classId,
      }).all();
      const legacy = await tx.orm.public.Student.where({
        classId: input.classId,
      })
        .select("id")
        .all();
      const classStudentIds = [
        ...new Set([
          ...enrollments.map((enrollment) => enrollment.studentId),
          ...legacy.map((student) => student.id),
        ]),
      ];
      if (classStudentIds.length === 0) {
        throw new AppError(409, "The residential student list has changed; reload it before saving");
      }
      students = students.where((student) => student.id.in(classStudentIds));
    }
    const roster = await students.select("id").all();
    const expectedStudentIds = roster.map((student) => student.id).sort();
    const submittedStudentIds = input.students
      .map((student) => student.studentId)
      .sort();
    if (
      expectedStudentIds.length !== submittedStudentIds.length ||
      expectedStudentIds.some(
        (studentId, index) => studentId !== submittedStudentIds[index],
      )
    ) {
      throw new AppError(
        409,
        "The residential student list has changed; reload it before saving",
      );
    }

    const existingRecords = await tx.orm.public.MealAttendance.where({
      date: input.date,
    })
      .where((record) => record.studentId.in(expectedStudentIds))
      .all();
    const existingByKey = new Map(
      existingRecords.map((record) => [
        `${record.studentId}:${record.mealType}`,
        record,
      ]),
    );

    for (const student of input.students) {
      for (const mealType of mealTypes) {
        const status: MealStatus = student.absent
          ? "absent"
          : student[mealType]
            ? "eaten"
            : "skipped";
        const existing = existingByKey.get(
          `${student.studentId}:${mealType}`,
        );
        if (existing) {
          await tx.orm.public.MealAttendance.where({ id: existing.id }).update({
            status,
            mealPlanId: null,
          });
        } else {
          await tx.orm.public.MealAttendance.create({
            studentId: student.studentId,
            date: input.date,
            mealType,
            mealPlanId: null,
            status,
          });
        }
      }
    }

    return { date: input.date, classId: input.classId, students: roster.length };
  });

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
    const [enrollments, legacy] = await Promise.all([
      db.orm.public.StudentEnrollment.where({ classId }).all(),
      db.orm.public.Student.where({ classId }).select("id").all(),
    ]);
    studentIds = [
      ...new Set([
        ...enrollments.map((enrollment) => enrollment.studentId),
        ...legacy.map((student) => student.id),
      ]),
    ];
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
