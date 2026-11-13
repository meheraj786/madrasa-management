import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { notFoundHandler } from "./middlewares/notFound";
import { globalErrorHandler } from "./middlewares/errorHandler";
import healthRouter from "./modules/health/health.route";
import authRouter from "./modules/auth/auth.route";
import { requireAuth } from "./middlewares/requireAuth";
import attendanceRouter from "./modules/attendance/attendance.route";
import classRouter from "./modules/class/class.route";
import dashboardRouter from "./modules/dashboard/dashboard.route";
import donationRouter from "./modules/donation/donation.route";
import examRouter from "./modules/exam/exam.route";
import expenseRouter from "./modules/expense/expense.route";
import feeRouter from "./modules/fee/fee.route";
import hostelRouter from "./modules/hostel/hostel.route";
import mealRouter from "./modules/meal/meal.route";
import noticeRouter from "./modules/notice/notice.route";
import routineRouter from "./modules/routine/routine.route";
import staffRouter from "./modules/staff/staff.route";
import studentRouter from "./modules/student/student.route";
import subjectRouter from "./modules/subject/subject.route";
import teacherRouter from "./modules/teacher/teacher.route";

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
app.use("/api/attendance", requireAuth, attendanceRouter);
app.use("/api/classes", requireAuth, classRouter);
app.use("/api/donations", requireAuth, donationRouter);
app.use("/api/exams", requireAuth, examRouter);
app.use("/api/expenses", requireAuth, expenseRouter);
app.use("/api/fees", requireAuth, feeRouter);
app.use("/api/hostel", requireAuth, hostelRouter);
app.use("/api/meals", requireAuth, mealRouter);
app.use("/api/notices", requireAuth, noticeRouter);
app.use("/api/routines", requireAuth, routineRouter);
app.use("/api/staff", requireAuth, staffRouter);
app.use("/api/students", requireAuth, studentRouter);
app.use("/api/subjects", requireAuth, subjectRouter);
app.use("/api/teachers", requireAuth, teacherRouter);

app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
