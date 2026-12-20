import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import type {
  classSubjectBatchCreateSchema,
  classSubjectListQuerySchema,
} from "./class.validation.js";
import { classCreateSchema, classUpdateSchema } from "./class.validation.js";

const classCrudService = createCrudService("Class");
type ClassCreate = z.output<typeof classCreateSchema>;

const resolveAcademicYear = async (
  input: Partial<ClassCreate>,
) => {
  if (!input.academicYearId && !input.academicYear) {
    const settings = await db.orm.public.InstitutionSettings
      .include("currentAcademicYear", (year) =>
        year.select("id", "name"),
      )
      .first();
    if (settings?.currentAcademicYear) {
      return {
        academicYearId: settings.currentAcademicYear.id,
        academicYear: settings.currentAcademicYear.name,
      };
    }
  }
  if (input.academicYearId) {
    const year = await db.orm.public.AcademicYear.first({
      id: input.academicYearId,
    });
    if (!year) throw new AppError(404, "Academic year not found");
    return {
      academicYearId: year.id,
      academicYear: year.name,
    };
  }
  return { academicYear: input.academicYear };
};

export const classService = {
  ...classCrudService,
  async create(rawInput: Record<string, unknown>) {
    const input = classCreateSchema.parse(rawInput);
    const academicYear = await resolveAcademicYear(input);
    return classCrudService.create({ ...input, ...academicYear });
  },
  async update(id: string, rawInput: Record<string, unknown>) {
    const input = classUpdateSchema.parse(rawInput);
    const academicYear =
      input.academicYearId !== undefined || input.academicYear !== undefined
        ? await resolveAcademicYear(input)
        : {};
    return classCrudService.update(id, { ...input, ...academicYear });
  },
};
export const classSubjectService = createCrudService("ClassSubject");

type ClassSubjectBatchCreate = z.output<typeof classSubjectBatchCreateSchema>;
type ClassSubjectListQuery = z.output<typeof classSubjectListQuerySchema>;

export type ClassListQuery = {
  page: number;
  limit: number;
  q?: string;
  shift?: "morning" | "day" | "evening" | "night";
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

export const getClassDetail = async (id: string) => {
  const classRecord = await db.orm.public.Class.first({ id });
  if (!classRecord) throw new AppError(404, "Class not found");

  const [students, legacyStudents, assignments, timetable, exams, examSchedules] =
    await Promise.all([
      db.orm.public.StudentEnrollment.where({ classId: id })
        .include("student", (student) =>
          student.select(
            "id",
            "studentId",
            "name",
            "nameBn",
            "gender",
            "isActive",
          ),
        )
        .orderBy((enrollment) => enrollment.rollNumber.asc())
        .all(),
      db.orm.public.Student.where({ classId: id })
        .select(
          "id",
          "studentId",
          "name",
          "nameBn",
          "gender",
          "isActive",
          "rollNumber",
          "admissionDate",
          "createdAt",
        )
        .all(),
      db.orm.public.ClassSubject.where({ classId: id })
        .include("subject", (subject) =>
          subject.select("id", "name", "code", "type"),
        )
        .include("teacher", (teacher) =>
          teacher.select("id", "teacherId", "name", "nameBn", "designation"),
        )
        .all(),
      db.orm.public.Timetable.where({ classId: id })
        .include("subject", (subject) =>
          subject.select("id", "name", "code"),
        )
        .include("teacher", (teacher) =>
          teacher.select("id", "teacherId", "name", "nameBn"),
        )
        .all(),
      db.orm.public.Exam.where({ classId: id }).all(),
      db.orm.public.ExamSchedule.where({ classId: id })
        .include("subject", (subject) =>
          subject.select("id", "name", "code"),
        )
        .all(),
    ]);

  const examResults = await Promise.all(
    exams.map(async (exam) => ({
      exam,
      results: await db.orm.public.ExamResult.where({
        examId: exam.id,
      })
        .include("student", (student) =>
          student.select("id", "studentId", "name", "nameBn"),
        )
        .include("subject", (subject) =>
          subject.select("id", "name", "code"),
        )
        .all(),
    })),
  );
  const enrolledStudentIds = new Set(
    students.map((enrollment) => enrollment.studentId),
  );
  const roster = [
    ...students,
    ...legacyStudents
      .filter((student) => !enrolledStudentIds.has(student.id))
      .map((student) => ({
        id: student.id,
        studentId: student.id,
        classId: id,
        rollNumber: student.rollNumber ?? "—",
        admissionDate: student.admissionDate,
        createdAt: student.createdAt,
        student: {
          id: student.id,
          studentId: student.studentId,
          name: student.name,
          nameBn: student.nameBn,
          gender: student.gender,
          isActive: student.isActive,
        },
      })),
  ].sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true }));

  return {
    class: classRecord,
    students: roster,
    assignments,
    timetable,
    exams: examResults,
    examSchedules,
  };
};

export const enrollStudentInClass = (
  classId: string,
  input: { studentId: string; rollNumber: string; admissionDate: Date },
) =>
  db.transaction(async (tx) => {
    const [classRecord, student, existing] = await Promise.all([
      tx.orm.public.Class.first({ id: classId }),
      tx.orm.public.Student.first({ id: input.studentId }),
      tx.orm.public.StudentEnrollment.where({
        studentId: input.studentId,
        classId,
      }).first(),
    ]);
    if (!classRecord) throw new AppError(404, "Class not found");
    if (!student) throw new AppError(404, "Student not found");
    if (existing || student.classId === classId) {
      throw new AppError(409, "Student is already enrolled in this class");
    }

    const [enrollmentWithRoll, legacyStudentWithRoll] = await Promise.all([
      tx.orm.public.StudentEnrollment.where({
        classId,
        rollNumber: input.rollNumber,
      }).first(),
      tx.orm.public.Student.where({
        classId,
        rollNumber: input.rollNumber,
      }).first(),
    ]);
    if (enrollmentWithRoll || legacyStudentWithRoll) {
      throw new AppError(409, "This roll number is already used in this class");
    }

    const enrollment = await tx.orm.public.StudentEnrollment.create({
      studentId: input.studentId,
      classId,
      rollNumber: input.rollNumber,
      admissionDate: input.admissionDate.toISOString().slice(0, 10),
    });
    if (!student.classId) {
      await tx.orm.public.Student.where({ id: student.id }).update({
        classId,
        rollNumber: input.rollNumber,
      });
    }
    return enrollment;
  });

export const updateStudentEnrollment = (
  classId: string,
  studentId: string,
  input: { rollNumber: string; admissionDate: Date },
) =>
  db.transaction(async (tx) => {
    const [classRecord, student] = await Promise.all([
      tx.orm.public.Class.first({ id: classId }),
      tx.orm.public.Student.first({ id: studentId }),
    ]);
    if (!classRecord) throw new AppError(404, "Class not found");
    if (!student) throw new AppError(404, "Student not found");

    const [enrollmentWithRoll, legacyStudentWithRoll] = await Promise.all([
      tx.orm.public.StudentEnrollment.where({
        classId,
        rollNumber: input.rollNumber,
      }).first(),
      tx.orm.public.Student.where({
        classId,
        rollNumber: input.rollNumber,
      }).first(),
    ]);
    if (
      (enrollmentWithRoll && enrollmentWithRoll.studentId !== studentId) ||
      (legacyStudentWithRoll && legacyStudentWithRoll.id !== studentId)
    ) {
      throw new AppError(409, "This roll number is already used in this class");
    }

    const enrollment = await tx.orm.public.StudentEnrollment.where({
      studentId,
      classId,
    }).first();
    const admissionDate = input.admissionDate.toISOString().slice(0, 10);
    if (enrollment) {
      await tx.orm.public.StudentEnrollment.where({ id: enrollment.id }).update({
        rollNumber: input.rollNumber,
        admissionDate,
      });
    } else {
      await tx.orm.public.StudentEnrollment.create({
        studentId,
        classId,
        rollNumber: input.rollNumber,
        admissionDate,
      });
    }

    if (student.classId === classId) {
      await tx.orm.public.Student.where({ id: studentId }).update({
        rollNumber: input.rollNumber,
        admissionDate,
      });
    }
    return tx.orm.public.StudentEnrollment.where({
      studentId,
      classId,
    }).first();
  });

export const removeStudentEnrollment = async (
  classId: string,
  studentId: string,
) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.first({ id: studentId });
    if (!student) throw new AppError(404, "Student not found");

    const enrollment = await tx.orm.public.StudentEnrollment.where({
      studentId,
      classId,
    }).first();
    if (enrollment) {
      await tx.orm.public.StudentEnrollment.where({ id: enrollment.id }).delete();
    }

    if (student.classId === classId) {
      await tx.orm.public.Student.where({ id: studentId }).update({
        classId: null,
        rollNumber: null,
      });
    }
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
