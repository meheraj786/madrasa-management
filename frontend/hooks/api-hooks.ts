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
import type {
  Admin,
  ChangePasswordInput,
  CreateAdminInput,
  LoginInput,
  UpdateAdminInput,
} from "@/validators/auth";
import type { CrudApi } from "@/server/crud-api";
import {
  academicYearsApi,
  assetsApi,
  agendasApi,
  agendaCommentsApi,
  agendaDetailApi,
  authApi,
  activityLogApi,
  classesApi,
  classDetailApi,
  classEnrollmentApi,
  classStatsApi,
  classSubjectBatchApi,
  classSubjectsApi,
  dashboardApi,
  imdadMonthlyRecordsApi,
  imdadRosterApi,
  lifetimeMembersApi,
  donationsApi,
  examResultsApi,
  examSchedulesApi,
  examsApi,
  expensesApi,
  feeCollectionsApi,
  feePaymentsApi,
  feeStructuresApi,
  healthApi,
  hostelAllocationListApi,
  hostelRoomListApi,
  hostelRoomsApi,
  hostelStatsApi,
  libraryBooksApi,
  dailyMealAttendanceApi,
  noticesApi,
  salariesApi,
  staffApi,
  studentAttendanceApi,
  studentAttendanceListApi,
  studentFeesApi,
  studentHostelApi,
  studentProfileApi,
  studentStatsApi,
  studentsApi,
  subjectStatsApi,
  subjectsApi,
  teacherAttendanceApi,
  teacherAttendanceListApi,
  teacherStatsApi,
  teachersApi,
  timetableBatchApi,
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
  relatedKeys: readonly (readonly unknown[])[] = [],
): CrudHooks<TRecord, TCreate, TUpdate> {
  const rootKey = ["api", key] as const;
  const invalidateRelated = (queryClient: ReturnType<typeof useQueryClient>) =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: rootKey }),
      ...relatedKeys.map((queryKey) =>
        queryClient.invalidateQueries({ queryKey }),
      ),
    ]);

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
        onSuccess: () => invalidateRelated(queryClient),
      });
    },
    useUpdate: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: ({ id, data }: { id: string; data: TUpdate }) =>
          api.update(id, data),
        onSuccess: () => invalidateRelated(queryClient),
      });
    },
    useDelete: () => {
      const queryClient = useQueryClient();
      return useMutation({
        mutationFn: api.remove,
        onSuccess: () => invalidateRelated(queryClient),
      });
    },
  };
}

function useAllCrudRecords<
  TRecord extends EntityMetadata,
  TCreate extends object,
  TUpdate extends object,
>(
  key: string,
  api: CrudApi<TRecord, TCreate, TUpdate>,
): UseQueryResult<PaginatedData<TRecord>, Error> {
  return useQuery({
    queryKey: ["api", key, "all"],
    queryFn: async () => {
      const firstPage = await api.list({ page: 1, limit: 100 });
      if (firstPage.pagination.pageCount <= 1) return firstPage;

      const remainingPages = [];
      for (let page = 2; page <= firstPage.pagination.pageCount; page += 5) {
        const batch = await Promise.all(
          Array.from(
            { length: Math.min(5, firstPage.pagination.pageCount - page + 1) },
            (_, index) => api.list({ page: page + index, limit: 100 }),
          ),
        );
        remainingPages.push(...batch);
      }
      return {
        data: [
          ...firstPage.data,
          ...remainingPages.flatMap((page) => page.data),
        ],
        pagination: firstPage.pagination,
      };
    },
  });
}

export const studentHooks = createCrudHooks("students", studentsApi, [
  ["api", "class-detail"],
]);
export const useAllStudents = (
  query: Partial<Pick<PaginationQuery, "classId" | "academicYear">> = {},
  enabled = true,
) =>
  useQuery({
    queryKey: ["api", "students", "all", query],
    queryFn: async () => {
      const firstPage = await studentsApi.list({
        ...query,
        page: 1,
        limit: 100,
      });
      if (firstPage.pagination.pageCount <= 1) return firstPage;
      const remainingPages = [];
      for (let page = 2; page <= firstPage.pagination.pageCount; page += 5) {
        const batch = await Promise.all(
          Array.from(
            { length: Math.min(5, firstPage.pagination.pageCount - page + 1) },
            (_, index) =>
              studentsApi.list({
                ...query,
                page: page + index,
                limit: 100,
              }),
          ),
        );
        remainingPages.push(...batch);
      }
      return {
        data: [
          ...firstPage.data,
          ...remainingPages.flatMap((page) => page.data),
        ],
        pagination: firstPage.pagination,
      };
    },
    enabled,
  });
export const teacherHooks = createCrudHooks("teachers", teachersApi);
export const useAllTeachers = () => useAllCrudRecords("teachers", teachersApi);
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
export const useAllStaff = () => useAllCrudRecords("staff", staffApi);
export const classHooks = createCrudHooks("classes", classesApi, [
  ["api", "class-subjects"],
  ["api", "classes", "stats"],
  ["api", "class-detail"],
]);
export const useAllClasses = () => useAllCrudRecords("classes", classesApi);
export const academicYearHooks = createCrudHooks(
  "academic-years",
  academicYearsApi.resource,
);
export const useAllAcademicYears = () =>
  useAllCrudRecords("academic-years", academicYearsApi.resource);
export const useAcademicYearSettings = () =>
  useQuery({
    queryKey: ["api", "academic-years", "settings"],
    queryFn: academicYearsApi.settings,
  });
export const useUpdateAcademicYearSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: academicYearsApi.updateSettings,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["api", "academic-years"],
        }),
        queryClient.invalidateQueries({ queryKey: ["api", "classes"] }),
      ]),
  });
};
export const useClassDetail = (id: string, enabled = true) =>
  useQuery({
    queryKey: ["api", "class-detail", id],
    queryFn: () => classDetailApi.get(id),
    enabled: enabled && Boolean(id),
  });
export const useEnrollStudent = (classId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof classEnrollmentApi.create>[1]) =>
      classEnrollmentApi.create(classId, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["api", "class-detail", classId],
        }),
        queryClient.invalidateQueries({ queryKey: ["api", "students"] }),
      ]),
  });
};
export const useUpdateEnrollment = (classId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      rollNumber,
      admissionDate,
    }: {
      studentId: string;
      rollNumber: string;
      admissionDate: string;
    }) =>
      classEnrollmentApi.update(classId, studentId, {
        rollNumber,
        admissionDate,
      }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["api", "class-detail", classId],
        }),
        queryClient.invalidateQueries({ queryKey: ["api", "students"] }),
      ]),
  });
};
export const useRemoveEnrollment = (classId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (studentId: string) =>
      classEnrollmentApi.remove(classId, studentId),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["api", "class-detail", classId],
        }),
        queryClient.invalidateQueries({ queryKey: ["api", "students"] }),
      ]),
  });
};
export const useClassStats = (enabled = true) =>
  useQuery({
    queryKey: ["api", "classes", "stats"],
    queryFn: classStatsApi.get,
    enabled,
  });
export const classSubjectHooks = {
  ...createCrudHooks("class-subjects", classSubjectsApi, [
    ["api", "classes", "stats"],
  ]),
  useCreateBatch: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: classSubjectBatchApi.create,
      onSuccess: () =>
        Promise.all([
          queryClient.invalidateQueries({
            queryKey: ["api", "class-subjects"],
          }),
          queryClient.invalidateQueries({
            queryKey: ["api", "classes", "stats"],
          }),
        ]),
    });
  },
};
export const useAllClassSubjects = () =>
  useAllCrudRecords("class-subjects", classSubjectsApi);
export const subjectHooks = createCrudHooks("subjects", subjectsApi);
export const useAllSubjects = () => useAllCrudRecords("subjects", subjectsApi);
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
const fetchAllAttendancePages = async <TRecord extends EntityMetadata>(
  list: (query: PaginationQuery) => Promise<PaginatedData<TRecord>>,
  query: PaginationQuery,
) => {
  const firstPage = await list({ ...query, page: 1, limit: 100 });
  if (firstPage.pagination.pageCount <= 1) return firstPage;
  const pages = [];
  for (let page = 2; page <= firstPage.pagination.pageCount; page += 5) {
    const batch = await Promise.all(
      Array.from(
        { length: Math.min(5, firstPage.pagination.pageCount - page + 1) },
        (_, index) => list({ ...query, page: page + index, limit: 100 }),
      ),
    );
    pages.push(...batch);
  }
  return {
    data: [...firstPage.data, ...pages.flatMap((page) => page.data)],
    pagination: firstPage.pagination,
  };
};
export const useStudentAttendanceForDate = (query: PaginationQuery) =>
  useQuery({
    queryKey: ["api", "student-attendance", "list", query],
    queryFn: () => fetchAllAttendancePages(studentAttendanceListApi.list, query),
    enabled: Boolean(query.date),
  });
export const teacherAttendanceHooks = createCrudHooks(
  "teacher-attendance",
  teacherAttendanceApi,
);
export const useTeacherAttendanceForDate = (query: PaginationQuery) =>
  useQuery({
    queryKey: ["api", "teacher-attendance", "list", query],
    queryFn: () => fetchAllAttendancePages(teacherAttendanceListApi.list, query),
    enabled: Boolean(query.date),
  });
export const donationHooks = createCrudHooks("donations", donationsApi);
export const useAllDonations = () =>
  useAllCrudRecords("donations", donationsApi);
export const useLifetimeMembers = () =>
  useQuery({
    queryKey: ["api", "lifetime-members"],
    queryFn: lifetimeMembersApi.list,
  });
export const useLifetimeMemberCollections = () =>
  useQuery({
    queryKey: ["api", "lifetime-members", "collections"],
    queryFn: lifetimeMembersApi.listCollections,
  });
const invalidateLifetimeMemberData = (
  queryClient: ReturnType<typeof useQueryClient>,
) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["api", "lifetime-members"] }),
    queryClient.invalidateQueries({
      queryKey: ["api", "lifetime-members", "collections"],
    }),
  ]);
export const lifetimeMemberHooks = {
  useCreate: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: lifetimeMembersApi.create,
      onSuccess: () => invalidateLifetimeMemberData(queryClient),
    });
  },
  useUpdate: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: ({ id, data }: { id: string; data: Parameters<typeof lifetimeMembersApi.update>[1] }) =>
        lifetimeMembersApi.update(id, data),
      onSuccess: () => invalidateLifetimeMemberData(queryClient),
    });
  },
  useDelete: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: lifetimeMembersApi.remove,
      onSuccess: () => invalidateLifetimeMemberData(queryClient),
    });
  },
  useCollect: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: lifetimeMembersApi.collect,
      onSuccess: () => invalidateLifetimeMemberData(queryClient),
    });
  },
};
export const assetHooks = createCrudHooks("assets", assetsApi);
export const useAllAssets = () => useAllCrudRecords("assets", assetsApi);
export const libraryBookHooks = createCrudHooks(
  "library-books",
  libraryBooksApi,
);
export const useAllLibraryBooks = () =>
  useAllCrudRecords("library-books", libraryBooksApi);
export const expenseHooks = createCrudHooks("expenses", expensesApi);
export const useAllExpenses = () => useAllCrudRecords("expenses", expensesApi);
export const useAllFeeStructures = () =>
  useAllCrudRecords("fee-structures", feeStructuresApi);
export const useAllStudentFees = () =>
  useAllCrudRecords("student-fees", studentFeesApi);
export const useAllFeePayments = () =>
  useAllCrudRecords("fee-payments", feePaymentsApi);
export const useCollectFee = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: feeCollectionsApi.collect,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["api", "student-fees"] }),
        queryClient.invalidateQueries({ queryKey: ["api", "fee-payments"] }),
      ]),
  });
};
export const examHooks = createCrudHooks("exams", examsApi);
export const useAllExams = () => useAllCrudRecords("exams", examsApi);
export const examResultHooks = createCrudHooks("exam-results", examResultsApi);
export const useAllExamResults = () =>
  useAllCrudRecords("exam-results", examResultsApi);
export const examScheduleHooks = createCrudHooks(
  "exam-schedules",
  examSchedulesApi,
);
export const useAllExamSchedules = () =>
  useAllCrudRecords("exam-schedules", examSchedulesApi);
export const hostelRoomHooks = createCrudHooks("hostel-rooms", hostelRoomsApi, [
  ["api", "hostel-stats"],
]);
export const useHostelRooms = (query: PaginationQuery = {}, enabled = true) =>
  useQuery({
    queryKey: ["api", "hostel-rooms", "list", query],
    queryFn: () => hostelRoomListApi.list(query),
    enabled,
  });
export const useHostelStats = (enabled = true) =>
  useQuery({
    queryKey: ["api", "hostel-stats"],
    queryFn: hostelStatsApi.get,
    enabled,
  });
export const studentHostelHooks = createCrudHooks(
  "student-hostel",
  studentHostelApi,
  [["api", "hostel-stats"], ["api", "hostel-rooms"]],
);
export const useAllStudentHostels = () =>
  useAllCrudRecords("student-hostel", studentHostelApi);
export const useHostelAllocations = (
  query: PaginationQuery = {},
  enabled = true,
) =>
  useQuery({
    queryKey: ["api", "student-hostel", "list", query],
    queryFn: () => hostelAllocationListApi.list(query),
    enabled,
  });
export const useDailyMealAttendance = (
  date: string,
  classId: string | null,
  enabled = true,
) =>
  useQuery({
    queryKey: ["api", "daily-meal-attendance", date, classId],
    queryFn: () => dailyMealAttendanceApi.get(date, classId ?? undefined),
    enabled: enabled && Boolean(date),
  });
export const useSaveDailyMealAttendance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: dailyMealAttendanceApi.save,
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ["api", "daily-meal-attendance"],
      }),
  });
};
export const feeStructureHooks = createCrudHooks(
  "fee-structures",
  feeStructuresApi,
);
export const studentFeeHooks = createCrudHooks("student-fees", studentFeesApi);
export const feePaymentHooks = createCrudHooks(
  "fee-payments",
  feePaymentsApi,
  [["api", "student-fees"]],
);
export const noticeHooks = createCrudHooks("notices", noticesApi);
export const useAllNotices = () => useAllCrudRecords("notices", noticesApi);
export const useSalaries = (type?: "teacher" | "staff", enabled = true) =>
  useQuery({
    queryKey: ["api", "salaries", type ?? "all"],
    queryFn: () => salariesApi.list(type),
    enabled,
  });
export const useCreateSalary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: salariesApi.create,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["api", "salaries"] }),
  });
};
export const useUpdateSalary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof salariesApi.update>[1] }) =>
      salariesApi.update(id, data),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["api", "salaries"] }),
  });
};
export const useDeleteSalary = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: salariesApi.remove,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["api", "salaries"] }),
  });
};
export const agendaHooks = createCrudHooks("agendas", agendasApi, [
  ["api", "agenda-detail"],
]);
export const useAllAgendas = () => useAllCrudRecords("agendas", agendasApi);
export const useAgendaDetail = (id: string, enabled = true) =>
  useQuery({
    queryKey: ["api", "agenda-detail", id],
    queryFn: () => agendaDetailApi.get(id),
    enabled: enabled && Boolean(id),
  });
const invalidateAgendaQueries = (
  queryClient: ReturnType<typeof useQueryClient>,
  agendaId: string,
) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ["api", "agendas"] }),
    queryClient.invalidateQueries({
      queryKey: ["api", "agenda-detail", agendaId],
    }),
  ]);
export const useCreateAgendaComment = (agendaId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<typeof agendaCommentsApi.create>[1]) =>
      agendaCommentsApi.create(agendaId, input),
    onSuccess: () => invalidateAgendaQueries(queryClient, agendaId),
  });
};
export const useUpdateAgendaComment = (agendaId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      commentId,
      input,
    }: {
      commentId: string;
      input: Parameters<typeof agendaCommentsApi.update>[2];
    }) => agendaCommentsApi.update(agendaId, commentId, input),
    onSuccess: () => invalidateAgendaQueries(queryClient, agendaId),
  });
};
export const useDeleteAgendaComment = (agendaId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (commentId: string) =>
      agendaCommentsApi.remove(agendaId, commentId),
    onSuccess: () => invalidateAgendaQueries(queryClient, agendaId),
  });
};
export const imdadMonthlyRecordHooks = createCrudHooks(
  "imdad-records",
  imdadMonthlyRecordsApi,
  [["api", "imdad-roster"]],
);
export const useAllImdadMonthlyRecords = () =>
  useAllCrudRecords("imdad-records", imdadMonthlyRecordsApi);
export const useImdadRoster = (enabled = true) =>
  useQuery({
    queryKey: ["api", "imdad-roster"],
    queryFn: imdadRosterApi.list,
    enabled,
  });
export const useAddImdadStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: imdadRosterApi.create,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["api", "imdad-roster"] }),
        queryClient.invalidateQueries({ queryKey: ["api", "students"] }),
      ]),
  });
};
export const useUpdateImdadStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      studentId,
      monthlyBudget,
    }: {
      studentId: string;
      monthlyBudget: number;
    }) => imdadRosterApi.update(studentId, { monthlyBudget }),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["api", "imdad-roster"] }),
        queryClient.invalidateQueries({ queryKey: ["api", "students"] }),
      ]),
  });
};
export const useRemoveImdadStudent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: imdadRosterApi.remove,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ["api", "imdad-roster"] }),
        queryClient.invalidateQueries({ queryKey: ["api", "students"] }),
      ]),
  });
};
export const timetableHooks = {
  ...createCrudHooks("timetables", timetablesApi),
  useCreateBatch: () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationFn: timetableBatchApi.create,
      onSuccess: () =>
        queryClient.invalidateQueries({ queryKey: ["api", "timetables"] }),
    });
  },
};
export const useAllTimetables = () =>
  useAllCrudRecords("timetables", timetablesApi);

export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: async (admin: Admin) => {
      await queryClient.cancelQueries({ queryKey: ["auth", "me"] });
      queryClient.setQueryData(["auth", "me"], admin);
    },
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

export const useChangePassword = () =>
  useMutation({
    mutationFn: (input: ChangePasswordInput) =>
      authApi.changePassword(input),
  });

export const useAdminUsers = () =>
  useQuery({
    queryKey: ["auth", "admins"],
    queryFn: authApi.listAdmins,
  });

export const useCreateAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateAdminInput) => authApi.createAdmin(input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["auth", "admins"] });
    },
  });
};

export const useUpdateAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateAdminInput }) =>
      authApi.updateAdmin(id, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["auth", "admins"] });
    },
  });
};

export const useDeleteAdmin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.deleteAdmin,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["auth", "admins"] });
    },
  });
};

export const useActivityLogs = (page: number) =>
  useQuery({
    queryKey: ["api", "activity-logs", page],
    queryFn: () => activityLogApi.list(page),
  });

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
