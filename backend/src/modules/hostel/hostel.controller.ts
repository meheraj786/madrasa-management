import { Request, Response } from "express";
import { z } from "zod";
import { createCrudController } from "../../common/crud";
import { AppError } from "../../middlewares/errorHandler";
import { db } from "../../prisma/db";
import {
  getHostelStats,
  hostelRoomService,
  listHostelRooms,
  listStudentHostel,
  studentHostelService,
} from "./hostel.service";
import {
  hostelRoomCreateSchema,
  hostelRoomListQuerySchema,
  hostelRoomUpdateSchema,
  studentHostelCreateSchema,
  studentHostelListQuerySchema,
  studentHostelUpdateSchema,
} from "./hostel.validation";

export const hostelRoomController = createCrudController(
  hostelRoomService,
  hostelRoomCreateSchema,
  hostelRoomUpdateSchema,
);
const studentHostelCrudController = createCrudController(
  studentHostelService,
  studentHostelCreateSchema,
  studentHostelUpdateSchema,
);
const getAllocationId = (req: Request) => {
  const rawId = req.params["id"];
  const id = Array.isArray(rawId) ? rawId[0] : rawId;
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) throw new AppError(400, "Record id must be a UUID");
  return parsed.data;
};
const ensureResidentialStudent = async (studentId: string) => {
  const student = await db.orm.public.Student.first({ id: studentId });
  if (!student) throw new AppError(400, "Student not found");
  if (student.residentialType !== "residential") {
    throw new AppError(
      400,
      "Only residential students can be allocated to hostel rooms",
    );
  }
};
export const studentHostelController = {
  ...studentHostelCrudController,
  create: async (req: Request, res: Response) => {
    const data = studentHostelCreateSchema.parse(req.body);
    await ensureResidentialStudent(data.studentId);
    res
      .status(201)
      .json({ success: true, data: await studentHostelService.create(data) });
  },
  update: async (req: Request, res: Response) => {
    const id = getAllocationId(req);
    const data = studentHostelUpdateSchema.parse(req.body);
    const existing = await db.orm.public.StudentHostel.first({ id });
    if (!existing) throw new AppError(404, "Record not found");
    const nextStudentId = data.studentId ?? existing.studentId;
    if (
      nextStudentId !== existing.studentId ||
      (data.isActive === true && !existing.isActive)
    ) {
      await ensureResidentialStudent(nextStudentId);
    }
    res.json({
      success: true,
      data: await studentHostelService.update(
        id,
        data as Record<string, unknown>,
      ),
    });
  },
};

export const hostelRoomListController = async (req: Request, res: Response) => {
  const result = await listHostelRooms(
    hostelRoomListQuerySchema.parse(req.query),
  );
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

export const studentHostelListController = async (
  req: Request,
  res: Response,
) => {
  const result = await listStudentHostel(
    studentHostelListQuerySchema.parse(req.query),
  );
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

export const hostelStatsController = async (_req: Request, res: Response) => {
  res.json({ success: true, data: await getHostelStats() });
};
