import { createCrudController } from "../../common/crud";
import {
  studentAttendanceService,
  teacherAttendanceService,
} from "./attendance.service";
import {
  studentAttendanceCreateSchema,
  studentAttendanceUpdateSchema,
  teacherAttendanceCreateSchema,
  teacherAttendanceUpdateSchema,
} from "./attendance.validation";

export const studentAttendanceController = createCrudController(
  studentAttendanceService,
  studentAttendanceCreateSchema,
  studentAttendanceUpdateSchema,
);
export const teacherAttendanceController = createCrudController(
  teacherAttendanceService,
  teacherAttendanceCreateSchema,
  teacherAttendanceUpdateSchema,
);
