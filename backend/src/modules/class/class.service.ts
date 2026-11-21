import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import type {
  classSubjectBatchCreateSchema,
  classSubjectListQuerySchema,
} from "./class.validation.js";

export const classService = createCrudService("Class");
export const classSubjectService = createCrudService("ClassSubject");

type ClassSubjectBatchCreate = z.output<typeof classSubjectBatchCreateSchema>;
type ClassSubjectListQuery = z.output<typeof classSubjectListQuerySchema>;

export type ClassListQuery = {
  page: number;
  limit: number;
  q?: string;
  shift?: "morning" | "day" | "evening";
  academicYear?: string;
};

const classCollection = (filters: Omit<ClassListQuery, "page" | "limit">) => {
  let classes = db.orm.public.Class;
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    classes = classes.where((record) =>
      or(
        record.name.ilike(pattern),
        record.section.ilike(pattern),
        record.academicYear.ilike(pattern),
      ),
    );
  }
  if (filters.shift) classes = classes.where({ shift: filters.shift });
  if (filters.academicYear)
    classes = classes.where({ academicYear: filters.academicYear });
  return classes;
};

export const listClasses = async ({
  page,
  limit,
  ...filters
}: ClassListQuery) => {
  const classes = classCollection(filters);
  const [data, aggregate] = await Promise.all([
    classes
      .orderBy((record) => record.createdAt.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    classes.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

const classSubjectCollection = (
  filters: Omit<ClassSubjectListQuery, "page" | "limit">,
) => {
  let assignments = db.orm.public.ClassSubject;
  if (filters.classId) assignments = assignments.where({ classId: filters.classId });
  if (filters.subjectId)
    assignments = assignments.where({ subjectId: filters.subjectId });
  if (filters.teacherId)
    assignments = assignments.where({ teacherId: filters.teacherId });
  return assignments;
};

export const listClassSubjects = async ({
  page,
  limit,
  ...filters
}: ClassSubjectListQuery) => {
  const assignments = classSubjectCollection(filters);
  const [data, aggregate] = await Promise.all([
    assignments
      .orderBy((record) => record.id.asc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    assignments.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

export const createClassSubjectBatch = (input: ClassSubjectBatchCreate) =>
  db.transaction(async (tx) => {
    const classRecord = await tx.orm.public.Class.first({ id: input.classId });
    if (!classRecord) throw new AppError(404, "Class not found");

    const currentAssignments = await tx.orm.public.ClassSubject.where({
      classId: input.classId,
    }).all();
    const assignedSubjectIds = new Set(
      currentAssignments.map((assignment) => assignment.subjectId),
    );

    for (const assignment of input.assignments) {
      if (assignedSubjectIds.has(assignment.subjectId)) {
        throw new AppError(409, "A subject is already assigned to this class");
      }

      const subject = await tx.orm.public.Subject.first({
        id: assignment.subjectId,
      });
      if (!subject) throw new AppError(400, "Selected subject was not found");

      const teacher = await tx.orm.public.Teacher.first({
        id: assignment.teacherId,
      });
      if (!teacher) throw new AppError(400, "Selected teacher was not found");

      assignedSubjectIds.add(assignment.subjectId);
    }

    const created = [];
    for (const assignment of input.assignments) {
      created.push(
        await tx.orm.public.ClassSubject.create({
          classId: input.classId,
          subjectId: assignment.subjectId,
          teacherId: assignment.teacherId,
        }),
      );
    }
    return created;
  });

export const getClassStats = async () => {
  const [
    classes,
    students,
    assignments,
    generalSubjects,
    islamicSubjects,
    hifzSubjects,
  ] = await Promise.all([
    db.orm.public.Class.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Student.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.ClassSubject.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Subject.where({ type: "general" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Subject.where({ type: "islamic" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Subject.where({ type: "hifz" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
  ]);
  return {
    totalClasses: classes.total,
    totalStudents: students.total,
    subjectAssignments: assignments.total,
    generalSubjects: generalSubjects.total,
    islamicSubjects: islamicSubjects.total,
    hifzSubjects: hifzSubjects.total,
  };
};
