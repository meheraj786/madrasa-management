"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import type {
  EntityMetadata,
  PaginatedData,
  PaginationQuery,
} from "@/validators/common";
import type { Admin, LoginInput } from "@/validators/auth";
import type { CrudApi } from "@/server/crud-api";
import {
  authApi,
  classesApi,
  classStatsApi,
  classSubjectsApi,
  donationsApi,
  dashboardApi,
  examResultsApi,
  examsApi,
  expensesApi,
  feePaymentsApi,
  feeStructuresApi,
  healthApi,
  hostelRoomsApi,
  mealAttendanceApi,
  mealPlansApi,
  noticesApi,
  staffApi,
  studentAttendanceApi,
  studentFeesApi,
  studentProfileApi,
  studentStatsApi,
  studentHostelApi,
  studentsApi,
  subjectsApi,
  subjectStatsApi,
  teacherAttendanceApi,
  teacherStatsApi,
  teachersApi,
  timetablesApi,
} from "@/server";
import type { DashboardSummary } from "@/validators/dashboard";

type CrudHooks<
  TRecord extends EntityMetadata,
  TCreate extends object,
  TUpdate extends object,
> = {
  useList: (
    query?: PaginationQuery,
    enabled?: boolean,
  ) => UseQueryResult<PaginatedData<TRecord>, Error>;
  useDetail: (id: string, enabled?: boolean) => UseQueryResult<TRecord, Error>;
  useCreate: () => UseMutationResult<TRecord, Error, TCreate>;
  useUpdate: () => UseMutationResult<
    TRecord,
    Error,
    { id: string; data: TUpdate }
  >;
  useDelete: () => UseMutationResult<void, Error, string>;
};

function createCrudHooks<
  TRecord extends EntityMetadata,
  TCreate extends object,
  TUpdate extends object,
>(
  key: string,
  api: CrudApi<TRecord, TCreate, TUpdate>,
): CrudHooks<TRecord, TCreate, TUpdate> {
  const rootKey = ["api", key] as const;

  return {
    useList: (query = {}, enabled = true) =>
      useQuery({
        queryKey: [...rootKey, "list", query],
        queryFn: () => api.list(query),
        enabled,
      }),
    useDetail: (id, enabled = true) =>
      useQuery({
        queryKey: [...rootKey, "detail", id],
        queryFn: () => api.get(id),
        enabled: enabled && Boolean(id),
      }),
    useCreate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: api.create,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: rootKey }),
      });
    },
    useUpdate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: ({ id, data }: { id: string; data: TUpdate }) =>
          api.update(id, data),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: rootKey }),
      });
    },
    useDelete: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: api.remove,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: rootKey }),
      });
    },
  };
}

export const studentHooks = createCrudHooks("students", studentsApi);
export const teacherHooks = createCrudHooks("teachers", teachersApi);
export const useStudentStats = (enabled = true) =>
  useQuery({
    queryKey: ["api", "students", "stats"],
    queryFn: studentStatsApi.get,
    enabled,
  });
export const useStudentProfile = (id: string, enabled = true) =>
  useQuery({
    queryKey: ["api", "students", "profile", id],
    queryFn: () => studentProfileApi.get(id),
    enabled: enabled && Boolean(id),
  });
export const useTeacherStats = (enabled = true) =>
  useQuery({
    queryKey: ["api", "teachers", "stats"],
    queryFn: teacherStatsApi.get,
    enabled,
  });
export const staffHooks = createCrudHooks("staff", staffApi);
export const classHooks = createCrudHooks("classes", classesApi);
export const useClassStats = (enabled = true) =>
  useQuery({
    queryKey: ["api", "classes", "stats"],
    queryFn: classStatsApi.get,
    enabled,
  });
export const classSubjectHooks = createCrudHooks(
  "class-subjects",
  classSubjectsApi,
);
export const subjectHooks = createCrudHooks("subjects", subjectsApi);
export const useSubjectStats = (enabled = true) =>
  useQuery({
    queryKey: ["api", "subjects", "stats"],
    queryFn: subjectStatsApi.get,
    enabled,
  });
export const studentAttendanceHooks = createCrudHooks(
  "student-attendance",
  studentAttendanceApi,
);
export const teacherAttendanceHooks = createCrudHooks(
  "teacher-attendance",
  teacherAttendanceApi,
);
export const donationHooks = createCrudHooks("donations", donationsApi);
export const expenseHooks = createCrudHooks("expenses", expensesApi);
export const examHooks = createCrudHooks("exams", examsApi);
export const examResultHooks = createCrudHooks("exam-results", examResultsApi);
export const hostelRoomHooks = createCrudHooks("hostel-rooms", hostelRoomsApi);
export const studentHostelHooks = createCrudHooks(
  "student-hostel",
  studentHostelApi,
);
export const mealPlanHooks = createCrudHooks("meal-plans", mealPlansApi);
export const mealAttendanceHooks = createCrudHooks(
  "meal-attendance",
  mealAttendanceApi,
);
export const feeStructureHooks = createCrudHooks(
  "fee-structures",
  feeStructuresApi,
);
export const studentFeeHooks = createCrudHooks("student-fees", studentFeesApi);
export const feePaymentHooks = createCrudHooks("fee-payments", feePaymentsApi);
export const noticeHooks = createCrudHooks("notices", noticesApi);
export const timetableHooks = createCrudHooks("timetables", timetablesApi);

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: (admin: Admin) =>
      queryClient.setQueryData(["auth", "me"], admin),
  });
};

export const useCurrentAdmin = () =>
  useQuery({
    queryKey: ["auth", "me"],
    queryFn: authApi.me,
    retry: false,
  });

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => queryClient.clear(),
  });
};

export const useDashboardSummary = (enabled = true) =>
  useQuery<DashboardSummary>({
    queryKey: ["api", "dashboard", "summary"],
    queryFn: dashboardApi.summary,
    enabled,
  });

export const useHealth = () =>
  useQuery({
    queryKey: ["api", "health"],
    queryFn: healthApi.get,
    retry: false,
  });
