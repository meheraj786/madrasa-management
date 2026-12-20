import { z } from "zod";
import { dateSchema, dateTimeSchema, uuidSchema } from "./common";

export const classCreateSchema = z.object({
  name: z.string().trim().min(1),
  section: z.string().trim().nullable().optional(),
  shift: z.enum(["morning", "day", "evening", "night"]),
  academicYearId: uuidSchema.optional(),
  academicYear: z.string().trim().min(1),
});
export const classUpdateSchema = classCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const classEnrollmentCreateSchema = z.object({
  studentId: uuidSchema,
  rollNumber: z.string().trim().min(1),
  admissionDate: dateSchema,
});
export const classDetailSchema = z.object({
  class: classCreateSchema.extend({
    id: uuidSchema,
    createdAt: dateTimeSchema,
  }),
  students: z.array(
    z.object({
      id: uuidSchema,
      studentId: uuidSchema,
      classId: uuidSchema,
      rollNumber: z.string(),
      admissionDate: dateSchema,
      createdAt: dateTimeSchema,
      student: z.object({
        id: uuidSchema,
        studentId: z.string(),
        name: z.string(),
        nameBn: z.string(),
        gender: z.enum(["male", "female"]),
        isActive: z.boolean(),
      }),
    }),
  ),
  assignments: z.array(
    z.object({
      id: uuidSchema,
      classId: uuidSchema,
      subjectId: uuidSchema,
      teacherId: uuidSchema,
      subject: z.object({
        id: uuidSchema,
        name: z.string(),
        code: z.string().nullable(),
        type: z.enum([
          "general",
          "islamic",
          "hifz",
          "quran",
          "akaid",
          "masayel",
          "sirat",
          "ferake_batila",
          "dua",
          "bishoy_vittik_taleem",
          "tajbid_mashk",
          "darse_quran",
          "bishoy_vittik_muhajra",
        ]),
      }),
      teacher: z.object({
        id: uuidSchema,
        teacherId: z.string(),
        name: z.string(),
        nameBn: z.string(),
        designation: z.string(),
      }),
    }),
  ),
  timetable: z.array(
    z.object({
      id: uuidSchema,
      classId: uuidSchema,
      subjectId: uuidSchema,
      teacherId: uuidSchema,
      dayOfWeek: z.enum([
        "saturday",
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
      ]),
      startTime: z.string(),
      endTime: z.string(),
      room: z.string().nullable(),
      subject: z.object({
        id: uuidSchema,
        name: z.string(),
        code: z.string().nullable(),
      }),
      teacher: z.object({
        id: uuidSchema,
        teacherId: z.string(),
        name: z.string(),
        nameBn: z.string(),
      }),
    }),
  ),
  exams: z.array(
    z.object({
      exam: z.object({
        id: uuidSchema,
        name: z.string(),
        classId: uuidSchema,
        examDate: dateSchema,
        academicYear: z.string(),
        isCancelled: z.boolean(),
      }),
      results: z.array(
        z.object({
          id: uuidSchema,
          examId: uuidSchema,
          studentId: uuidSchema,
          subjectId: uuidSchema,
          marksObtained: z.coerce.number(),
          totalMarks: z.coerce.number(),
          grade: z.string(),
          status: z.string(),
          remarks: z.string().nullable(),
          student: z.object({
            id: uuidSchema,
            studentId: z.string(),
            name: z.string(),
            nameBn: z.string(),
          }),
          subject: z.object({
            id: uuidSchema,
            name: z.string(),
            code: z.string().nullable(),
          }),
        }),
      ),
    }),
  ),
  examSchedules: z.array(
    z.object({
      id: uuidSchema,
      name: z.string(),
      classId: uuidSchema,
      subjectId: uuidSchema,
      academicYear: z.string(),
      examDate: dateSchema,
      startTime: z.string(),
      endTime: z.string(),
      subject: z.object({
        id: uuidSchema,
        name: z.string(),
        code: z.string().nullable(),
      }),
    }),
  ),
});

export const subjectCreateSchema = z.object({
  name: z.string().trim().min(1),
  code: z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() === "" ? null : value,
    z.string().trim().min(1).nullable().optional(),
  ),
  type: z.enum([
    "general",
    "islamic",
    "hifz",
    "quran",
    "akaid",
    "masayel",
    "sirat",
    "ferake_batila",
    "dua",
    "bishoy_vittik_taleem",
    "tajbid_mashk",
    "darse_quran",
    "bishoy_vittik_muhajra",
  ]),
});
export const subjectUpdateSchema = subjectCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const classSubjectCreateSchema = z.object({
  classId: uuidSchema,
  subjectId: uuidSchema,
  teacherId: uuidSchema,
});
const classSubjectBatchItemSchema = z.object({
  subjectId: uuidSchema,
  teacherId: uuidSchema,
});
export const classSubjectBatchCreateSchema = z
  .object({
    classId: uuidSchema,
    assignments: z.array(classSubjectBatchItemSchema).min(1).max(100),
  })
  .superRefine(({ assignments }, context) => {
    const subjectIds = new Set<string>();
    assignments.forEach(({ subjectId }, index) => {
      if (subjectIds.has(subjectId)) {
        context.addIssue({
          code: "custom",
          message: "A subject can only be assigned once per class",
          path: ["assignments", index, "subjectId"],
        });
      }
      subjectIds.add(subjectId);
    });
  });
export const classSubjectUpdateSchema = classSubjectCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const studentCreateSchema = z.object({
  studentId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  dateOfBirth: dateSchema,
  gender: z.enum(["male", "female"]),
  bloodGroup: z.string().trim().nullable().optional(),
  residentialType: z.enum(["residential", "non_residential"]),
  residentialLevel: z
    .enum(["full_residential", "residential", "partial_residential"])
    .nullable()
    .optional(),
  ageGroup: z
    .enum(["child", "adolescent", "young", "adult", "middle_aged", "elderly"])
    .nullable()
    .optional(),
  receivesImdad: z.boolean().optional(),
  imdadAmount: z.number().nonnegative().nullable().optional(),
  isRevertedMuslim: z.boolean().optional(),
  admissionDate: dateSchema,
  classId: uuidSchema.nullable().optional(),
  rollNumber: z.string().trim().min(1).nullable().optional(),
  guardianName: z.string().trim().min(1),
  guardianPhone: z.string().trim().min(1),
  guardianRelation: z.string().trim().min(1),
  address: z.string().trim().min(1),
  isActive: z.boolean().optional(),
  inactiveReason: z.string().trim().nullable().optional(),
});
export const studentUpdateSchema = studentCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const teacherCreateSchema = z.object({
  teacherId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  nameBn: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  email: z.email().nullable().optional(),
  designation: z.string().trim().min(1),
  joiningDate: dateSchema,
  salary: z.coerce.number().nonnegative(),
  isActive: z.boolean().optional(),
});
export const teacherUpdateSchema = teacherCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const staffCreateSchema = z.object({
  name: z.string().trim().min(1),
  phone: z.string().trim().min(1),
  designation: z.string().trim().min(1),
  salary: z.coerce.number().nonnegative(),
  joiningDate: dateSchema,
  isActive: z.boolean().optional(),
});
export const staffUpdateSchema = staffCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export const studentStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  active: z.number().int().nonnegative(),
  inactive: z.number().int().nonnegative(),
  male: z.number().int().nonnegative(),
  female: z.number().int().nonnegative(),
  residential: z.number().int().nonnegative(),
  nonResidential: z.number().int().nonnegative(),
});

export const teacherStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  active: z.number().int().nonnegative(),
  inactive: z.number().int().nonnegative(),
  monthlyPayroll: z.coerce.number().nonnegative(),
  subjectAssignments: z.number().int().nonnegative(),
});

export const classStatsSchema = z.object({
  totalClasses: z.number().int().nonnegative(),
  totalStudents: z.number().int().nonnegative(),
  subjectAssignments: z.number().int().nonnegative(),
  generalSubjects: z.number().int().nonnegative(),
  islamicSubjects: z.number().int().nonnegative(),
  hifzSubjects: z.number().int().nonnegative(),
});

export const subjectStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  general: z.number().int().nonnegative(),
  islamic: z.number().int().nonnegative(),
  hifz: z.number().int().nonnegative(),
  assignments: z.number().int().nonnegative(),
});

export const studentProfileSchema = z.object({
  student: studentCreateSchema.extend({
    id: uuidSchema,
    createdAt: dateTimeSchema,
    updatedAt: dateTimeSchema,
    imdadAmount: z.coerce.number().nonnegative().nullable().optional(),
  }),
  class: classCreateSchema
    .extend({ id: uuidSchema, createdAt: dateTimeSchema })
    .nullable(),
  enrollments: z.array(
    z.object({
      id: uuidSchema,
      studentId: uuidSchema,
      classId: uuidSchema,
      rollNumber: z.string(),
      admissionDate: dateSchema,
      createdAt: dateTimeSchema,
      class: classCreateSchema.extend({
        id: uuidSchema,
        createdAt: dateTimeSchema,
      }),
    }),
  ),
  attendance: z.object({
    totals: z.object({
      present: z.number().int().nonnegative(),
      absent: z.number().int().nonnegative(),
      leave: z.number().int().nonnegative(),
      total: z.number().int().nonnegative(),
      percentage: z.number().min(0).max(100),
    }),
    recent: z.array(
      z.object({
        id: uuidSchema,
        studentId: uuidSchema,
        date: dateSchema,
        status: z.enum(["present", "absent", "leave"]),
        remarks: z.string().nullable(),
      }),
    ),
  }),
  fees: z.array(
    z.object({
      id: uuidSchema,
      studentId: uuidSchema,
      feeStructureId: uuidSchema.nullable(),
      feeType: z
        .enum(["admission", "monthly", "hostel", "exam", "other"])
        .nullable(),
      feeMonth: z.string().nullable(),
      examId: uuidSchema.nullable(),
      amount: z.coerce.number().nonnegative(),
      dueDate: dateSchema,
      status: z.enum(["pending", "partial", "paid", "overdue"]),
      createdAt: dateTimeSchema,
    }),
  ),
  hostel: z.object({
    allocation: z
      .object({
        id: uuidSchema,
        studentId: uuidSchema,
        roomId: uuidSchema,
        bedNumber: z.string(),
        allocatedDate: dateSchema,
        releaseDate: dateSchema.nullable(),
        isActive: z.boolean(),
      })
      .nullable(),
    room: z
      .object({
        id: uuidSchema,
        roomNumber: z.string(),
        capacity: z.number().int(),
        currentOccupancy: z.number().int(),
        floor: z.string(),
        isActive: z.boolean(),
      })
      .nullable(),
  }),
});

export type ClassCreate = z.output<typeof classCreateSchema>;
export type ClassUpdate = z.output<typeof classUpdateSchema>;
export type ClassDetail = z.output<typeof classDetailSchema>;
export type ClassEnrollmentCreate = z.output<typeof classEnrollmentCreateSchema>;
export type SubjectCreate = z.output<typeof subjectCreateSchema>;
export type SubjectUpdate = z.output<typeof subjectUpdateSchema>;
export type ClassSubjectCreate = z.output<typeof classSubjectCreateSchema>;
export type ClassSubjectBatchCreate = z.output<
  typeof classSubjectBatchCreateSchema
>;
export type ClassSubjectUpdate = z.output<typeof classSubjectUpdateSchema>;
export type StudentCreate = z.output<typeof studentCreateSchema>;
export type StudentUpdate = z.output<typeof studentUpdateSchema>;
export type TeacherCreate = z.output<typeof teacherCreateSchema>;
export type TeacherUpdate = z.output<typeof teacherUpdateSchema>;
export type StaffCreate = z.output<typeof staffCreateSchema>;
export type StaffUpdate = z.output<typeof staffUpdateSchema>;
export type StudentStats = z.output<typeof studentStatsSchema>;
export type TeacherStats = z.output<typeof teacherStatsSchema>;
export type ClassStats = z.output<typeof classStatsSchema>;
export type SubjectStats = z.output<typeof subjectStatsSchema>;
export type StudentProfile = z.output<typeof studentProfileSchema>;
