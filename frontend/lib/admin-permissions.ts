import type {
  Admin,
  AdminPermission,
  permissionModules,
} from "@/validators/auth";

export type AdminModule = (typeof permissionModules)[number];
export type AdminAction = "view" | "create" | "update" | "delete";

const actionFields: Record<AdminAction, keyof AdminPermission> = {
  view: "canView",
  create: "canCreate",
  update: "canUpdate",
  delete: "canDelete",
};

export function canAdminPerform(
  admin: Admin,
  module: AdminModule,
  action: AdminAction,
) {
  return (
    admin.isSuperAdmin ||
    Boolean(
      admin.permissions.find((permission) => permission.module === module)?.[
        actionFields[action]
      ],
    )
  );
}

export function moduleForPath(pathname: string): AdminModule | null {
  const routeModules: [string, AdminModule][] = [
    ["/dashboard", "dashboard"],
    ["/reports", "reports"],
    ["/students", "students"],
    ["/teachers", "teachers"],
    ["/staff", "staff"],
    ["/classes", "classes"],
    ["/subjects", "subjects"],
    ["/routines", "routines"],
    ["/exams", "exams"],
    ["/attendance", "attendance"],
    ["/hostel", "hostel"],
    ["/meals", "meals"],
    ["/fees", "fees"],
    ["/donations", "donations"],
    ["/salaries", "salaries"],
    ["/expenses", "expenses"],
    ["/imdad", "imdad"],
    ["/lifetime-members", "lifetime-members"],
    ["/academic-years", "academic-years"],
    ["/assets", "assets"],
    ["/notices", "notices"],
    ["/agendas", "agendas"],
    ["/library", "library"],
  ];
  return routeModules.find(([route]) => pathname.startsWith(route))?.[1] ?? null;
}

export const moduleLabels: Record<AdminModule, string> = {
  dashboard: "ড্যাশবোর্ড",
  reports: "রিপোর্ট",
  students: "ছাত্র ব্যবস্থাপনা",
  teachers: "শিক্ষক মণ্ডলী",
  staff: "স্টাফ ও কর্মচারী",
  classes: "ক্লাস ও বিষয়",
  subjects: "বিষয় তালিকা",
  routines: "রুটিন / সময়সূচি",
  exams: "পরীক্ষা ও ফলাফল",
  attendance: "হাজিরা ও উপস্থিতি",
  hostel: "আবাসিক / হোস্টেল",
  meals: "খাবার ব্যবস্থাপনা",
  fees: "ফি ও পেমেন্ট",
  donations: "অনুদান ও দানপত্র",
  salaries: "বেতন ব্যবস্থাপনা",
  expenses: "ব্যয় ও হিসাব",
  imdad: "ইমদাদী তলাবা",
  "lifetime-members": "আজীবন সদস্য",
  "academic-years": "শিক্ষাবর্ষ",
  assets: "সম্পদ ব্যবস্থাপনা",
  notices: "নোটিশ বোর্ড",
  agendas: "Agenda",
  library: "লাইব্রেরি",
};

export const modulePaths: Record<AdminModule, string> = {
  dashboard: "/dashboard",
  reports: "/reports",
  students: "/students",
  teachers: "/teachers",
  staff: "/staff",
  classes: "/classes",
  subjects: "/subjects",
  routines: "/routines",
  exams: "/exams",
  attendance: "/attendance",
  hostel: "/hostel",
  meals: "/meals",
  fees: "/fees",
  donations: "/donations",
  salaries: "/salaries",
  expenses: "/expenses",
  imdad: "/imdad",
  "lifetime-members": "/lifetime-members",
  "academic-years": "/academic-years",
  assets: "/assets",
  notices: "/notices",
  agendas: "/agendas",
  library: "/library",
};
