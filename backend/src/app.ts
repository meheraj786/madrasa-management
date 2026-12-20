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
app.use("/api/health", healthRouter);
app.use("/api/auth", authRouter);
app.use("/api/dashboard", requireAuth, dashboardRouter);
app.use("/api/assets", requireAuth, assetRouter);
app.use("/api/agendas", requireAuth, agendaRouter);
app.use("/api/attendance", requireAuth, attendanceRouter);
app.use("/api/classes", requireAuth, classRouter);
app.use("/api/donations", requireAuth, donationRouter);
app.use("/api/imdad", requireAuth, imdadRouter);
app.use("/api/exams", requireAuth, examRouter);
app.use("/api/expenses", requireAuth, expenseRouter);
app.use("/api/fees", requireAuth, feeRouter);
app.use("/api/hostel", requireAuth, hostelRouter);
app.use("/api/library", requireAuth, libraryRouter);
app.use("/api/lifetime-members", requireAuth, lifetimeMemberRouter);
app.use("/api/meals", requireAuth, mealRouter);
app.use("/api/notices", requireAuth, noticeRouter);
app.use("/api/routines", requireAuth, routineRouter);
app.use("/api/salaries", requireAuth, salaryRouter);
app.use("/api/staff", requireAuth, staffRouter);
app.use("/api/students", requireAuth, studentRouter);
app.use("/api/subjects", requireAuth, subjectRouter);
app.use("/api/teachers", requireAuth, teacherRouter);
app.use("/api/academic-years", requireAuth, academicYearRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
