import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { db } from "../../prisma/db.js";

export const teacherService = createCrudService("Teacher");

export type TeacherListQuery = {
  page: number;
  limit: number;
  q?: string;
  designation?: string;
  isActive?: boolean;
};

const teacherCollection = (
  filters: Omit<TeacherListQuery, "page" | "limit">,
) => {
  let teachers = db.orm.public.Teacher;
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    teachers = teachers.where((teacher) =>
      or(
        teacher.teacherId.ilike(pattern),
        teacher.name.ilike(pattern),
        teacher.nameBn.ilike(pattern),
        teacher.phone.ilike(pattern),
        teacher.email.ilike(pattern),
        teacher.designation.ilike(pattern),
      ),
    );
  }
  if (filters.designation) {
    teachers = teachers.where((teacher) =>
      teacher.designation.ilike(`%${filters.designation}%`),
    );
  }
  if (filters.isActive !== undefined) {
    teachers = teachers.where({ isActive: filters.isActive });
  }
  return teachers;
};

export const listTeachers = async ({
  page,
  limit,
  ...filters
}: TeacherListQuery) => {
  const teachers = teacherCollection(filters);
  const [data, aggregate] = await Promise.all([
    teachers
      .orderBy((teacher) => teacher.createdAt.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    teachers.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

export const getTeacherStats = async () => {
  const [all, active, payroll, assignments] = await Promise.all([
    db.orm.public.Teacher.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Teacher.where({ isActive: true }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Teacher.where({ isActive: true }).aggregate((aggregate) => ({
      totalPayroll: aggregate.sum("salary"),
    })),
    db.orm.public.ClassSubject.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
  ]);
  return {
    total: all.total,
    active: active.total,
    inactive: all.total - active.total,
    monthlyPayroll: payroll.totalPayroll ?? "0",
    subjectAssignments: assignments.total,
  };
};
