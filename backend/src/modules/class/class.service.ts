import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud";
import { db } from "../../prisma/db";

export const classService = createCrudService("Class");
export const classSubjectService = createCrudService("ClassSubject");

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
