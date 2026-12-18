import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { db } from "../../prisma/db.js";

export const studentAttendanceService = createCrudService("StudentAttendance");
export const teacherAttendanceService = createCrudService("TeacherAttendance");

type AttendanceListQuery = {
  page: number;
  limit: number;
  date?: string;
  classId?: string;
  q?: string;
};

export const listStudentAttendance = async ({
  page,
  limit,
  date,
  classId,
  q,
}: AttendanceListQuery) => {
  if (!date && !classId && !q) {
    const [data, total] = await Promise.all([
      studentAttendanceService.list(page, limit),
      studentAttendanceService.count(),
    ]);
    return { data, total, page, limit };
  }
  let students = db.orm.public.Student.where({ isActive: true });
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
    if (classStudentIds.length === 0) {
      return { data: [], total: 0, page, limit };
    }
    students = students.where((student) => student.id.in(classStudentIds));
  }
  if (q) {
    const pattern = `%${q}%`;
    students = students.where((student) =>
      or(
        student.studentId.ilike(pattern),
        student.name.ilike(pattern),
        student.nameBn.ilike(pattern),
        student.rollNumber.ilike(pattern),
      ),
    );
  }
  const studentIds = (await students.select("id").all()).map(
    (student) => student.id,
  );
  if (studentIds.length === 0) {
    return { data: [], total: 0, page, limit };
  }

  let attendance = db.orm.public.StudentAttendance.where((record) =>
    record.studentId.in(studentIds),
  );
  if (date) attendance = attendance.where({ date });
  const [data, aggregate] = await Promise.all([
    attendance
      .include("student", (student) =>
        student.select("id", "studentId", "name", "nameBn", "classId", "rollNumber"),
      )
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    attendance.aggregate((result) => ({ total: result.count() })),
  ]);
  const enrollmentByStudentId = new Map(
    classEnrollments.map((enrollment) => [enrollment.studentId, enrollment]),
  );
  const mappedData = data.map((record) => {
    const enrollment = enrollmentByStudentId.get(record.studentId);
    return enrollment && record.student
      ? {
          ...record,
          student: {
            ...record.student,
            classId: enrollment.classId,
            rollNumber: enrollment.rollNumber,
          },
        }
      : record;
  });
  return { data: mappedData, total: aggregate.total, page, limit };
};

export const listTeacherAttendance = async ({
  page,
  limit,
  date,
  q,
}: AttendanceListQuery) => {
  if (!date && !q) {
    const [data, total] = await Promise.all([
      teacherAttendanceService.list(page, limit),
      teacherAttendanceService.count(),
    ]);
    return { data, total, page, limit };
  }
  let teachers = db.orm.public.Teacher.where({ isActive: true });
  if (q) {
    const pattern = `%${q}%`;
    teachers = teachers.where((teacher) =>
      or(
        teacher.teacherId.ilike(pattern),
        teacher.name.ilike(pattern),
        teacher.nameBn.ilike(pattern),
        teacher.phone.ilike(pattern),
        teacher.designation.ilike(pattern),
      ),
    );
  }
  const teacherIds = (await teachers.select("id").all()).map(
    (teacher) => teacher.id,
  );
  if (teacherIds.length === 0) {
    return { data: [], total: 0, page, limit };
  }

  let attendance = db.orm.public.TeacherAttendance.where((record) =>
    record.teacherId.in(teacherIds),
  );
  if (date) attendance = attendance.where({ date });
  const [data, aggregate] = await Promise.all([
    attendance
      .include("teacher", (teacher) =>
        teacher.select("id", "teacherId", "name", "nameBn", "designation"),
      )
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    attendance.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};
