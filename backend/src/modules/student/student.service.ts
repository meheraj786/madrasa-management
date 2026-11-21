import { and, or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";

export const studentService = createCrudService("Student");

export type StudentListQuery = {
  page: number;
  limit: number;
  q?: string;
  classId?: string;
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
  if (filters.classId) students = students.where({ classId: filters.classId });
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
  const students = studentCollection(filters);
  const [data, aggregate] = await Promise.all([
    students
      .orderBy((student) => student.createdAt.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    students.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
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
    present,
    absent,
    leave,
    recentAttendance,
    fees,
    allocation,
  ] = await Promise.all([
    db.orm.public.Class.first({ id: student.classId }),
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
    db.orm.public.FeeStructure.where({ classId: student.classId }).all(),
  ]);

  return {
    student,
    class: classRecord,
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
