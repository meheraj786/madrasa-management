import { createCrudController } from "../../common/crud.js";
import { Request, Response } from "express";
import {
  listStudentAttendance,
  listTeacherAttendance,
  studentAttendanceService,
  teacherAttendanceService,
} from "./attendance.service.js";
import {
  attendanceListQuerySchema,
  studentAttendanceCreateSchema,
  studentAttendanceUpdateSchema,
  teacherAttendanceCreateSchema,
  teacherAttendanceUpdateSchema,
} from "./attendance.validation.js";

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

const sendAttendanceList = (
  res: Response,
  result: Awaited<ReturnType<typeof listStudentAttendance>>,
) => {
  res.json({
    success: true,
    data: result.data,
    pagination: {
      page: result.page,
      limit: result.limit,
      total: result.total,
      pageCount: Math.ceil(result.total / result.limit),
    },
  });
};

export const studentAttendanceListController = async (
  req: Request,
  res: Response,
) => {
  const query = attendanceListQuerySchema.parse(req.query);
  sendAttendanceList(res, await listStudentAttendance(query));
};

export const teacherAttendanceListController = async (
  req: Request,
  res: Response,
) => {
  const query = attendanceListQuerySchema.parse(req.query);
  sendAttendanceList(res, await listTeacherAttendance(query));
};
