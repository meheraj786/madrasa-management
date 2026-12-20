import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { notFoundHandler } from "./middlewares/notFound.js";
import { globalErrorHandler } from "./middlewares/errorHandler.js";
import healthRouter from "./modules/health/health.route.js";
import authRouter from "./modules/auth/auth.route.js";
import { requireAuth } from "./middlewares/requireAuth.js";
import assetRouter from "./modules/asset/asset.route.js";
import agendaRouter from "./modules/agenda/agenda.route.js";
import attendanceRouter from "./modules/attendance/attendance.route.js";
import classRouter from "./modules/class/class.route.js";
import dashboardRouter from "./modules/dashboard/dashboard.route.js";
import donationRouter from "./modules/donation/donation.route.js";
import imdadRouter from "./modules/imdad/imdad.route.js";
import examRouter from "./modules/exam/exam.route.js";
import expenseRouter from "./modules/expense/expense.route.js";
import feeRouter from "./modules/fee/fee.route.js";
import hostelRouter from "./modules/hostel/hostel.route.js";
import libraryRouter from "./modules/library/library.route.js";
import lifetimeMemberRouter from "./modules/lifetime-member/lifetime-member.route.js";
import mealRouter from "./modules/meal/meal.route.js";
import noticeRouter from "./modules/notice/notice.route.js";
import routineRouter from "./modules/routine/routine.route.js";
import salaryRouter from "./modules/salary/salary.route.js";
import staffRouter from "./modules/staff/staff.route.js";
import studentRouter from "./modules/student/student.route.js";
import subjectRouter from "./modules/subject/subject.route.js";
import teacherRouter from "./modules/teacher/teacher.route.js";
import academicYearRouter from "./modules/academic-year/academic-year.route.js";
import {
  requirePermission,
  requireSuperAdmin,
} from "./modules/auth/permissions.js";
import { activityLogger } from "./middlewares/activityLogger.js";
import activityLogRouter from "./modules/activity-log/activity-log.route.js";

const app: Application = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
  }),
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Routes
app.use("/api", activityLogger);
app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use(
  "/api/activity-logs",
  requireAuth,
  requireSuperAdmin,
  activityLogRouter,
);
app.use("/api/dashboard", requireAuth, requirePermission("dashboard"), dashboardRouter);
app.use("/api/assets", requireAuth, requirePermission("assets"), assetRouter);
app.use("/api/agendas", requireAuth, requirePermission("agendas"), agendaRouter);
app.use("/api/attendance", requireAuth, requirePermission("attendance"), attendanceRouter);
app.use("/api/classes", requireAuth, requirePermission("classes"), classRouter);
app.use("/api/donations", requireAuth, requirePermission("donations"), donationRouter);
app.use("/api/imdad", requireAuth, requirePermission("imdad"), imdadRouter);
app.use("/api/exams", requireAuth, requirePermission("exams"), examRouter);
app.use("/api/expenses", requireAuth, requirePermission("expenses"), expenseRouter);
app.use("/api/fees", requireAuth, requirePermission("fees"), feeRouter);
app.use("/api/hostel", requireAuth, requirePermission("hostel"), hostelRouter);
app.use("/api/library", requireAuth, requirePermission("library"), libraryRouter);
app.use("/api/lifetime-members", requireAuth, requirePermission("lifetime-members"), lifetimeMemberRouter);
app.use("/api/meals", requireAuth, requirePermission("meals"), mealRouter);
app.use("/api/notices", requireAuth, requirePermission("notices"), noticeRouter);
app.use("/api/routines", requireAuth, requirePermission("routines"), routineRouter);
app.use("/api/salaries", requireAuth, requirePermission("salaries"), salaryRouter);
app.use("/api/staff", requireAuth, requirePermission("staff"), staffRouter);
app.use("/api/students", requireAuth, requirePermission("students"), studentRouter);
app.use("/api/subjects", requireAuth, requirePermission("subjects"), subjectRouter);
app.use("/api/teachers", requireAuth, requirePermission("teachers"), teacherRouter);
app.use("/api/academic-years", requireAuth, requirePermission("academic-years"), academicYearRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
