import { Router } from "express";
import {
  studentAttendanceController,
  studentAttendanceListController,
  teacherAttendanceController,
  teacherAttendanceListController,
} from "./attendance.controller.js";

const router = Router();
router.get("/students", studentAttendanceListController);
router.get("/students/:id", studentAttendanceController.get);
router.post("/students", studentAttendanceController.create);
router.patch("/students/:id", studentAttendanceController.update);
router.delete("/students/:id", studentAttendanceController.remove);
router.get("/teachers", teacherAttendanceListController);
router.get("/teachers/:id", teacherAttendanceController.get);
router.post("/teachers", teacherAttendanceController.create);
router.patch("/teachers/:id", teacherAttendanceController.update);
router.delete("/teachers/:id", teacherAttendanceController.remove);

export default router;
