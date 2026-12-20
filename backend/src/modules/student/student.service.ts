import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import {
  studentCreateSchema,
  studentUpdateSchema,
} from "./student.validation.js";

const baseStudentService = createCrudService("Student");
const dateOnly = (value: Date | string): string => {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return value.slice(0, 10);
};
export const studentService = {
  ...baseStudentService,
  async create(data: Record<string, unknown>) {
    const input = studentCreateSchema.parse(data);
    return db.transaction(async (tx) => {
      const classId = input.classId ?? undefined;
      const rollNumber = input.rollNumber?.trim() ?? undefined;
      if (classId) {
        if (!rollNumber) {
          throw new AppError(
            400,
            "A roll number is required when selecting a class",
          );
        }
        const classRecord = await tx.orm.public.Class.first({ id: classId });
        if (!classRecord) throw new AppError(400, "Selected class was not found");
        const [enrollmentWithRoll, legacyStudentWithRoll] = await Promise.all([
          tx.orm.public.StudentEnrollment.where({
            classId,
            rollNumber,
          }).first(),
          tx.orm.public.Student.where({ classId, rollNumber }).first(),
        ]);
        if (enrollmentWithRoll || legacyStudentWithRoll) {
          throw new AppError(409, "This roll number is already used in this class");
        }
      }
      const receivesImdad = input.receivesImdad ?? false;
      const imdadAmount = receivesImdad ? input.imdadAmount ?? null : null;
      const student = await tx.orm.public.Student.create({
        ...input,
        dateOfBirth: dateOnly(input.dateOfBirth),
        admissionDate: dateOnly(input.admissionDate),
        classId: classId ?? null,
        rollNumber: rollNumber ?? null,
        receivesImdad,
        imdadAmount:
          typeof imdadAmount === "number"
            ? imdadAmount.toFixed(2)
            : imdadAmount,
      });
      if (receivesImdad) {
        await tx.orm.public.ImdadStudent.create({
          studentId: student.id,
          monthlyBudget:
            typeof imdadAmount === "number"
              ? imdadAmount.toFixed(2)
              : imdadAmount ?? "0.00",
        });
      }
      if (classId && rollNumber) {
        await tx.orm.public.StudentEnrollment.create({
          studentId: student.id,
          classId,
          rollNumber,
          admissionDate: dateOnly(input.admissionDate),
        });
      }
      return student;
    });
  },
  async update(id: string, data: Record<string, unknown>) {
    const input = studentUpdateSchema.parse(data);
    return db.transaction(async (tx) => {
      const existing = await tx.orm.public.Student.first({ id });
      if (!existing) throw new AppError(404, "Record not found");
      const receivesImdad = input.receivesImdad ?? existing.receivesImdad;
      const imdadAmount = receivesImdad
        ? input.imdadAmount === undefined
          ? existing.imdadAmount
          : input.imdadAmount
        : null;
      const classId = input.classId ?? undefined;
      const rollNumber = input.rollNumber?.trim() ?? undefined;
      if (classId) {
        if (!rollNumber) {
          throw new AppError(
            400,
            "A roll number is required when selecting a class",
          );
        }
        const classRecord = await tx.orm.public.Class.first({ id: classId });
        if (!classRecord) throw new AppError(400, "Selected class was not found");
        const [enrollmentWithRoll, legacyStudentWithRoll] = await Promise.all([
          tx.orm.public.StudentEnrollment.where({
            classId,
            rollNumber,
          }).first(),
          tx.orm.public.Student.where({ classId, rollNumber }).first(),
        ]);
        if (
          (enrollmentWithRoll && enrollmentWithRoll.studentId !== id) ||
          (legacyStudentWithRoll && legacyStudentWithRoll.id !== id)
        ) {
          throw new AppError(409, "This roll number is already used in this class");
        }
        const enrollment = await tx.orm.public.StudentEnrollment.where({
          studentId: id,
          classId,
        }).first();
        if (enrollment) {
          await tx.orm.public.StudentEnrollment.where({
            id: enrollment.id,
          }).update({
            rollNumber,
            admissionDate:
              (input.admissionDate
                ? dateOnly(input.admissionDate)
                : undefined) ??
              enrollment.admissionDate,
          });
        } else {
          await tx.orm.public.StudentEnrollment.create({
            studentId: id,
            classId,
            rollNumber,
            admissionDate:
              (input.admissionDate
                ? dateOnly(input.admissionDate)
                : undefined) ??
              existing.admissionDate,
          });
        }
      }
      const updateData = {
        ...input,
        dateOfBirth: input.dateOfBirth
          ? dateOnly(input.dateOfBirth)
          : undefined,
        admissionDate: input.admissionDate
          ? dateOnly(input.admissionDate)
          : undefined,
        ...(input.classId === null ? { classId: null, rollNumber: null } : {}),
        receivesImdad,
        imdadAmount:
          typeof imdadAmount === "number"
            ? imdadAmount.toFixed(2)
            : imdadAmount,
      };
      await tx.orm.public.Student.where({ id }).update(updateData);
      const existingRoster = await tx.orm.public.ImdadStudent.where({
        studentId: id,
      }).first();
      if (receivesImdad) {
        const monthlyBudget =
          typeof imdadAmount === "number"
            ? imdadAmount.toFixed(2)
            : String(imdadAmount ?? "0.00");
        if (existingRoster) {
          await tx.orm.public.ImdadStudent.where({ id: existingRoster.id }).update({
            monthlyBudget,
            isActive: true,
          });
        } else {
          await tx.orm.public.ImdadStudent.create({
            studentId: id,
            monthlyBudget,
            isActive: true,
          });
        }
      } else if (existingRoster?.isActive) {
        await tx.orm.public.ImdadStudent.where({ id: existingRoster.id }).update({
          isActive: false,
        });
      }
      return tx.orm.public.Student.first({ id });
    });
  },
};

export type StudentListQuery = {
  page: number;
  limit: number;
  q?: string;
  classId?: string;
  academicYear?: string;
  gender?: "male" | "female";
  residentialType?: "residential" | "non_residential";
  isActive?: boolean;
};

const studentCollection = (
  filters: Omit<StudentListQuery, "page" | "limit">,
) => {
  let students = db.orm.public.Student;
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    students = students.where((student) =>
      or(
        student.studentId.ilike(pattern),
        student.name.ilike(pattern),
        student.nameBn.ilike(pattern),
        student.rollNumber.ilike(pattern),
        student.guardianName.ilike(pattern),
      ),
    );
  }
  if (filters.gender) students = students.where({ gender: filters.gender });
  if (filters.residentialType) {
    students = students.where({ residentialType: filters.residentialType });
  }
  if (filters.isActive !== undefined) {
    students = students.where({ isActive: filters.isActive });
  }
  return students;
};

export const listStudents = async ({
  page,
  limit,
  ...filters
}: StudentListQuery) => {
  let students = studentCollection(filters);
  const yearClassIds = filters.academicYear
    ? (await db.orm.public.Class.where({ academicYear: filters.academicYear })
        .select("id")
        .all()).map((record) => record.id)
    : undefined;
  const classIds = filters.classId ? [filters.classId] : yearClassIds;
  const enrollments = classIds
    ? (await Promise.all(
        classIds.map((classId) =>
          db.orm.public.StudentEnrollment.where({ classId }).all(),
        ),
      )).flat()
    : [];
  const legacyStudents = classIds
    ? (await Promise.all(
        classIds.map((classId) =>
          db.orm.public.Student.where({ classId }).select("id").all(),
        ),
      )).flat()
    : [];
  const enrolledIds = [
    ...new Set([
      ...enrollments.map((enrollment) => enrollment.studentId),
      ...legacyStudents.map((student) => student.id),
    ]),
  ];
  if ((filters.classId || filters.academicYear) && enrolledIds.length === 0) {
    return { data: [], total: 0, page, limit };
  }
  if (classIds) {
    students = students.where((student) => student.id.in(enrolledIds));
  }
  const [data, aggregate] = await Promise.all([
    students
      .orderBy((student) => student.createdAt.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    students.aggregate((result) => ({ total: result.count() })),
  ]);
  const enrollmentByStudent = new Map(
    enrollments.map((enrollment) => [enrollment.studentId, enrollment]),
  );
  const mappedData = data.map((student) => {
    const enrollment = enrollmentByStudent.get(student.id);
    return enrollment
      ? {
          ...student,
          classId: enrollment.classId,
          rollNumber: enrollment.rollNumber,
          admissionDate: enrollment.admissionDate,
        }
      : student;
  });
  return { data: mappedData, total: aggregate.total, page, limit };
};

export const getStudentStats = async () => {
  const [all, active, male, female, resident, nonResident] = await Promise.all([
    db.orm.public.Student.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Student.where({ isActive: true }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Student.where({ gender: "male" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Student.where({ gender: "female" }).aggregate(
      (aggregate) => ({ total: aggregate.count() }),
    ),
    db.orm.public.Student.where({ residentialType: "residential" }).aggregate(
      (aggregate) => ({ total: aggregate.count() }),
    ),
    db.orm.public.Student.where({
      residentialType: "non_residential",
    }).aggregate((aggregate) => ({ total: aggregate.count() })),
  ]);
  return {
    total: all.total,
    active: active.total,
    inactive: all.total - active.total,
    male: male.total,
    female: female.total,
    residential: resident.total,
    nonResidential: nonResident.total,
  };
};

export const getStudentProfile = async (id: string) => {
  const student = await db.orm.public.Student.first({ id });
  if (!student) throw new AppError(404, "Student not found");

  const [
    classRecord,
    enrollments,
    present,
    absent,
    leave,
    recentAttendance,
    fees,
    allocation,
  ] = await Promise.all([
    student.classId
      ? db.orm.public.Class.first({ id: student.classId })
      : Promise.resolve(null),
    db.orm.public.StudentEnrollment.where({ studentId: id })
      .include("class", (classRecord) =>
        classRecord.select(
          "id",
          "name",
          "section",
          "shift",
          "academicYear",
          "createdAt",
        ),
      )
      .orderBy((enrollment) => enrollment.admissionDate.desc())
      .all(),
    db.orm.public.StudentAttendance.where({
      studentId: id,
      status: "present",
    }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.StudentAttendance.where({
      studentId: id,
      status: "absent",
    }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.StudentAttendance.where({
      studentId: id,
      status: "leave",
    }).aggregate((aggregate) => ({ total: aggregate.count() })),
    db.orm.public.StudentAttendance.where({ studentId: id })
      .orderBy((record) => record.date.desc())
      .limit(30)
      .all(),
    db.orm.public.StudentFee.where({ studentId: id })
      .orderBy((record) => record.dueDate.desc())
      .limit(20)
      .all(),
    db.orm.public.StudentHostel.where({
      studentId: id,
      isActive: true,
    }).first(),
  ]);

  const attendanceTotal = present.total + absent.total + leave.total;
  const [hostelRoom, feeStructures] = await Promise.all([
    allocation
      ? db.orm.public.HostelRoom.first({ id: allocation.roomId })
      : Promise.resolve(null),
    student.classId
      ? db.orm.public.FeeStructure.where({ classId: student.classId }).all()
      : Promise.resolve([]),
  ]);
  const profileEnrollments =
    classRecord && !enrollments.some((enrollment) => enrollment.classId === classRecord.id)
      ? [
          {
            id: student.id,
            studentId: student.id,
            classId: classRecord.id,
            rollNumber: student.rollNumber ?? "—",
            admissionDate: student.admissionDate,
            createdAt: student.createdAt,
            class: classRecord,
          },
          ...enrollments,
        ]
      : enrollments;

  return {
    student,
    class: classRecord,
    enrollments: profileEnrollments,
    attendance: {
      totals: {
        present: present.total,
        absent: absent.total,
        leave: leave.total,
        total: attendanceTotal,
        percentage: attendanceTotal
          ? Math.round((present.total / attendanceTotal) * 1000) / 10
          : 0,
      },
      recent: recentAttendance,
    },
    fees: fees.map((fee) => ({
      ...fee,
      feeType:
        fee.feeType ??
        feeStructures.find((structure) => structure.id === fee.feeStructureId)
          ?.feeType ?? null,
    })),
    hostel: { allocation, room: hostelRoom },
  };
};
