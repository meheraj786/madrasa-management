import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  studentAttendanceController,
  teacherAttendanceController,
} from "./attendance.controller";

const router = Router();
mountCrudRoutes(router, "/students", studentAttendanceController);
mountCrudRoutes(router, "/teachers", teacherAttendanceController);

export default router;
