import { z } from "zod";
import type { EntityMetadata } from "@/validators/common";
import {
  classCreateSchema,
  classDetailSchema,
  classEnrollmentCreateSchema,
  classStatsSchema,
  classSubjectBatchCreateSchema,
  classSubjectCreateSchema,
  agendaCommentCreateSchema,
  agendaCommentRecordSchema,
  agendaCreateSchema,
  agendaDetailSchema,
  uuidSchema,
  assetCreateSchema,
  attendanceListQuerySchema,
  donationCreateSchema,
  examCreateSchema,
  examResultCreateSchema,
  examScheduleCreateSchema,
  expenseCreateSchema,
  feePaymentCreateSchema,
  feeCollectionCreateSchema,
  feeStructureCreateSchema,
  hostelRoomCreateSchema,
  hostelRoomListItemSchema,
  hostelStatsSchema,
  imdadMonthlyRecordSchema,
  imdadRosterItemSchema,
  imdadStudentCreateSchema,
  academicYearCreateSchema,
  institutionSettingsSchema,
  lifetimeMemberCollectionSchema,
  lifetimeMemberCreateSchema,
  lifetimeMemberCollectionRecordSchema,
  lifetimeMemberCollectionResultSchema,
  lifetimeMemberRecordSchema,
  libraryBookCreateSchema,
  dailyMealAttendanceResultSchema,
  dailyMealAttendanceSaveSchema,
  dailyMealAttendanceSchema,
  noticeCreateSchema,
  salaryCreateSchema,
  salaryRecordSchema,
  salaryUpdateSchema,
  staffCreateSchema,
  studentAttendanceCreateSchema,
  studentAttendanceListItemSchema,
  studentCreateSchema,
  studentProfileSchema,
  studentStatsSchema,
  studentFeeCreateSchema,
  studentHostelCreateSchema,
  studentHostelListItemSchema,
  subjectCreateSchema,
  subjectStatsSchema,
  teacherAttendanceCreateSchema,
  teacherAttendanceListItemSchema,
  teacherCreateSchema,
  teacherStatsSchema,
  timetableBatchCreateSchema,
  timetableCreateSchema,
} from "@/validators";
import type { DashboardSummary } from "@/validators/dashboard";
import { healthResponseSchema, type HealthResponse } from "@/validators/health";
import {
  paginationSchema,
  type ApiEnvelope,
  type PaginatedData,
  type PaginationQuery,
} from "@/validators/common";
import { apiClient } from "./api-client";
import { createCrudApi } from "./crud-api";

type Entity<T extends object> = T & EntityMetadata;
const resource = <TCreate extends object, TUpdate extends object>(
  path: string,
) => createCrudApi<Entity<TCreate>, TCreate, TUpdate>(path);
type CreateOf<T extends z.ZodType> = z.output<T>;
type UpdateOf<T extends z.ZodType> = z.output<T>;

const getPaginated = async <TSchema extends z.ZodType>(
  path: string,
  schema: TSchema,
  query: PaginationQuery = {},
): Promise<PaginatedData<z.output<TSchema>>> => {
  const { data } = await apiClient.get<
    ApiEnvelope<unknown[]> & { pagination: unknown }
  >(path, { params: query });
  return {
    data: z.array(schema).parse(data.data),
    pagination: paginationSchema.parse(data.pagination),
  };
};

export const studentsApi = resource<
  CreateOf<typeof studentCreateSchema>,
  UpdateOf<typeof import("@/validators").studentUpdateSchema>
>("/students");
export const teachersApi = resource<
  CreateOf<typeof teacherCreateSchema>,
  UpdateOf<typeof import("@/validators").teacherUpdateSchema>
>("/teachers");
export const studentStatsApi = {
  async get() {
    const { data } =
      await apiClient.get<ApiEnvelope<unknown>>("/students/stats");
    return studentStatsSchema.parse(data.data);
  },
};
export const studentProfileApi = {
  async get(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      `/students/${id}/profile`,
    );
    return studentProfileSchema.parse(data.data);
  },
};
export const teacherStatsApi = {
  async get() {
    const { data } =
      await apiClient.get<ApiEnvelope<unknown>>("/teachers/stats");
    return teacherStatsSchema.parse(data.data);
  },
};
export const staffApi = resource<
  CreateOf<typeof staffCreateSchema>,
  UpdateOf<typeof import("@/validators").staffUpdateSchema>
>("/staff");
export const classesApi = resource<
  CreateOf<typeof classCreateSchema>,
  UpdateOf<typeof import("@/validators").classUpdateSchema>
>("/classes");
export const academicYearsApi = {
  resource: resource<
    CreateOf<typeof academicYearCreateSchema>,
    UpdateOf<typeof import("@/validators").academicYearUpdateSchema>
  >("/academic-years"),
  async settings() {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      "/academic-years/settings",
    );
    return institutionSettingsSchema.parse(data.data);
  },
  async updateSettings(currentAcademicYearId: string) {
    const { data } = await apiClient.put<ApiEnvelope<unknown>>(
      "/academic-years/settings",
      { currentAcademicYearId },
    );
    return institutionSettingsSchema.parse(data.data);
  },
};
export const classDetailApi = {
  async get(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      `/classes/${id}/detail`,
    );
    return classDetailSchema.parse(data.data);
  },
};
export const classEnrollmentApi = {
  async create(
    classId: string,
    input: CreateOf<typeof classEnrollmentCreateSchema>,
  ) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      `/classes/${classId}/enrollments`,
      input,
    );
    return data.data;
  },
  async update(
    classId: string,
    studentId: string,
    input: { rollNumber: string; admissionDate: string },
  ) {
    const { data } = await apiClient.patch<ApiEnvelope<unknown>>(
      `/classes/${classId}/enrollments/${studentId}`,
      input,
    );
    return data.data;
  },
  async remove(classId: string, studentId: string) {
    await apiClient.delete(
      `/classes/${classId}/enrollments/${studentId}`,
    );
  },
};
export const classStatsApi = {
  async get() {
    const { data } =
      await apiClient.get<ApiEnvelope<unknown>>("/classes/stats");
    return classStatsSchema.parse(data.data);
  },
};
export const classSubjectsApi = resource<
  CreateOf<typeof classSubjectCreateSchema>,
  UpdateOf<typeof import("@/validators").classSubjectUpdateSchema>
>("/classes/subjects");
export const classSubjectBatchApi = {
  async create(input: CreateOf<typeof classSubjectBatchCreateSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/classes/subjects/batch",
      input,
    );
    return z
      .array(classSubjectCreateSchema.extend({ id: uuidSchema }))
      .parse(data.data);
  },
};
export const subjectsApi = resource<
  CreateOf<typeof subjectCreateSchema>,
  UpdateOf<typeof import("@/validators").subjectUpdateSchema>
>("/subjects");
export const subjectStatsApi = {
  async get() {
    const { data } =
      await apiClient.get<ApiEnvelope<unknown>>("/subjects/stats");
    return subjectStatsSchema.parse(data.data);
  },
};
export const studentAttendanceApi = resource<
  CreateOf<typeof studentAttendanceCreateSchema>,
  UpdateOf<typeof import("@/validators").studentAttendanceUpdateSchema>
>("/attendance/students");
export const teacherAttendanceApi = resource<
  CreateOf<typeof teacherAttendanceCreateSchema>,
  UpdateOf<typeof import("@/validators").teacherAttendanceUpdateSchema>
>("/attendance/teachers");
export const studentAttendanceListApi = {
  list: (query: PaginationQuery) =>
    getPaginated(
      "/attendance/students",
      studentAttendanceListItemSchema,
      attendanceListQuerySchema.parse(query),
    ),
};
export const teacherAttendanceListApi = {
  list: (query: PaginationQuery) =>
    getPaginated(
      "/attendance/teachers",
      teacherAttendanceListItemSchema,
      attendanceListQuerySchema.parse(query),
    ),
};
export const donationsApi = resource<
  CreateOf<typeof donationCreateSchema>,
  UpdateOf<typeof import("@/validators").donationUpdateSchema>
>("/donations");
export const lifetimeMembersApi = {
  async list() {
    const { data } =
      await apiClient.get<ApiEnvelope<unknown[]>>("/lifetime-members");
    return z.array(lifetimeMemberRecordSchema).parse(data.data);
  },
  async create(input: CreateOf<typeof lifetimeMemberCreateSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/lifetime-members",
      input,
    );
    return data.data;
  },
  async update(
    id: string,
    input: UpdateOf<typeof import("@/validators").lifetimeMemberUpdateSchema>,
  ) {
    const { data } = await apiClient.patch<ApiEnvelope<unknown>>(
      `/lifetime-members/${id}`,
      input,
    );
    return data.data;
  },
  async remove(id: string) {
    await apiClient.delete(`/lifetime-members/${id}`);
  },
  async collect(input: CreateOf<typeof lifetimeMemberCollectionSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/lifetime-members/collect",
      input,
    );
    return lifetimeMemberCollectionResultSchema.parse(data.data);
  },
  async listCollections() {
    const { data } = await apiClient.get<ApiEnvelope<unknown[]>>(
      "/lifetime-members/collections",
    );
    return z.array(lifetimeMemberCollectionRecordSchema).parse(data.data);
  },
};
export const assetsApi = resource<
  CreateOf<typeof assetCreateSchema>,
  UpdateOf<typeof import("@/validators").assetUpdateSchema>
>("/assets");
export const libraryBooksApi = resource<
  CreateOf<typeof libraryBookCreateSchema>,
  UpdateOf<typeof import("@/validators").libraryBookUpdateSchema>
>("/library");
export const expensesApi = resource<
  CreateOf<typeof expenseCreateSchema>,
  UpdateOf<typeof import("@/validators").expenseUpdateSchema>
>("/expenses");
export const examsApi = resource<
  CreateOf<typeof examCreateSchema>,
  UpdateOf<typeof import("@/validators").examUpdateSchema>
>("/exams");
export const examResultsApi = resource<
  CreateOf<typeof examResultCreateSchema>,
  UpdateOf<typeof import("@/validators").examResultUpdateSchema>
>("/exams/results");
export const examSchedulesApi = resource<
  CreateOf<typeof examScheduleCreateSchema>,
  UpdateOf<typeof import("@/validators").examScheduleUpdateSchema>
>("/exams/schedules");
export const hostelRoomsApi = resource<
  CreateOf<typeof hostelRoomCreateSchema>,
  UpdateOf<typeof import("@/validators").hostelRoomUpdateSchema>
>("/hostel/rooms");
export const hostelRoomListApi = {
  list: (query?: PaginationQuery) =>
    getPaginated("/hostel/rooms", hostelRoomListItemSchema, query),
};
export const hostelStatsApi = {
  async get() {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>("/hostel/stats");
    return hostelStatsSchema.parse(data.data);
  },
};
export const studentHostelApi = resource<
  CreateOf<typeof studentHostelCreateSchema>,
  UpdateOf<typeof import("@/validators").studentHostelUpdateSchema>
>("/hostel/allocations");
export const hostelAllocationListApi = {
  list: (query?: PaginationQuery) =>
    getPaginated("/hostel/allocations", studentHostelListItemSchema, query),
};
export const dailyMealAttendanceApi = {
  async get(date: string, classId?: string) {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      "/meals/attendance/daily",
      { params: { date, classId } },
    );
    return dailyMealAttendanceSchema.parse(data.data);
  },
  async save(input: CreateOf<typeof dailyMealAttendanceSaveSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/meals/attendance/daily",
      input,
    );
    return dailyMealAttendanceResultSchema.parse(data.data);
  },
};
export const feeStructuresApi = resource<
  CreateOf<typeof feeStructureCreateSchema>,
  UpdateOf<typeof import("@/validators").feeStructureUpdateSchema>
>("/fees/structures");
export const studentFeesApi = resource<
  CreateOf<typeof studentFeeCreateSchema>,
  UpdateOf<typeof import("@/validators").studentFeeUpdateSchema>
>("/fees/student-fees");
export const feePaymentsApi = resource<
  CreateOf<typeof feePaymentCreateSchema>,
  UpdateOf<typeof import("@/validators").feePaymentUpdateSchema>
>("/fees/payments");
export const feeCollectionsApi = {
  async collect(input: CreateOf<typeof feeCollectionCreateSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/fees/collect",
      input,
    );
    return data.data;
  },
};
export const noticesApi = resource<
  CreateOf<typeof noticeCreateSchema>,
  UpdateOf<typeof import("@/validators").noticeUpdateSchema>
>("/notices");
export const salariesApi = {
  async list(type?: "teacher" | "staff") {
    const { data } = await apiClient.get<ApiEnvelope<unknown[]>>(
      "/salaries",
      { params: type ? { type } : undefined },
    );
    return z.array(salaryRecordSchema).parse(data.data);
  },
  async get(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      `/salaries/${id}`,
    );
    return salaryRecordSchema.parse(data.data);
  },
  async create(input: CreateOf<typeof salaryCreateSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/salaries",
      input,
    );
    return salaryRecordSchema.parse(data.data);
  },
  async update(
    id: string,
    input: CreateOf<typeof salaryUpdateSchema>,
  ) {
    const { data } = await apiClient.patch<ApiEnvelope<unknown>>(
      `/salaries/${id}`,
      input,
    );
    return salaryRecordSchema.parse(data.data);
  },
  async remove(id: string) {
    await apiClient.delete(`/salaries/${id}`);
  },
};
export const imdadRosterApi = {
  async list() {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      "/imdad/students",
    );
    return z.array(imdadRosterItemSchema).parse(data.data);
  },
  async create(input: CreateOf<typeof imdadStudentCreateSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/imdad/students",
      input,
    );
    return data.data;
  },
  async update(
    studentId: string,
    input: { monthlyBudget: number },
  ) {
    const { data } = await apiClient.patch<ApiEnvelope<unknown>>(
      `/imdad/students/${studentId}`,
      input,
    );
    return data.data;
  },
  async remove(studentId: string) {
    await apiClient.delete(`/imdad/students/${studentId}`);
  },
};
export const imdadMonthlyRecordsApi = createCrudApi<
  Entity<z.output<typeof imdadMonthlyRecordSchema>>,
  CreateOf<typeof import("@/validators").imdadMonthlyRecordCreateSchema>,
  UpdateOf<typeof import("@/validators").imdadMonthlyRecordUpdateSchema>
>("/imdad/records");
export const agendasApi = resource<
  CreateOf<typeof agendaCreateSchema>,
  UpdateOf<typeof import("@/validators").agendaUpdateSchema>
>("/agendas");
export const agendaDetailApi = {
  async get(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<unknown>>(
      `/agendas/${id}/detail`,
    );
    return agendaDetailSchema.parse(data.data);
  },
};
export const agendaCommentsApi = {
  async create(
    agendaId: string,
    input: CreateOf<typeof agendaCommentCreateSchema>,
  ) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      `/agendas/${agendaId}/comments`,
      input,
    );
    return agendaCommentRecordSchema.parse(data.data);
  },
  async update(
    agendaId: string,
    commentId: string,
    input: CreateOf<typeof agendaCommentCreateSchema>,
  ) {
    const { data } = await apiClient.patch<ApiEnvelope<unknown>>(
      `/agendas/${agendaId}/comments/${commentId}`,
      input,
    );
    return agendaCommentRecordSchema.parse(data.data);
  },
  async remove(agendaId: string, commentId: string) {
    await apiClient.delete(`/agendas/${agendaId}/comments/${commentId}`);
  },
};
export const timetablesApi = resource<
  CreateOf<typeof timetableCreateSchema>,
  UpdateOf<typeof import("@/validators").timetableUpdateSchema>
>("/routines");
export const timetableBatchApi = {
  async create(input: CreateOf<typeof timetableBatchCreateSchema>) {
    const { data } = await apiClient.post<ApiEnvelope<unknown>>(
      "/routines/batch",
      input,
    );
    return data.data;
  },
};

export const dashboardApi = {
  async summary() {
    const { data } =
      await apiClient.get<ApiEnvelope<DashboardSummary>>("/dashboard");
    return data.data;
  },
};

export const healthApi = {
  async get(): Promise<HealthResponse> {
    const { data } = await apiClient.get<{
      success: boolean;
      message: string;
      timestamp: string;
    }>("/health");
    return healthResponseSchema.parse({
      message: data.message,
      timestamp: data.timestamp,
    });
  },
};

export type { PaginationQuery };
