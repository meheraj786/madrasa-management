import { Request, Response } from "express";
import { z } from "zod";
import { createCrudController } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import {
  createStudentHostelAllocation,
  getHostelStats,
  hostelRoomService,
  listHostelRooms,
  listStudentHostel,
  studentHostelService,
  updateHostelRoom,
  updateStudentHostelAllocation,
} from "./hostel.service.js";
import {
  hostelRoomCreateSchema,
  hostelRoomListQuerySchema,
  hostelRoomUpdateSchema,
  studentHostelCreateSchema,
  studentHostelListQuerySchema,
  studentHostelUpdateSchema,
} from "./hostel.validation.js";

const hostelRoomCrudController = createCrudController(
  hostelRoomService,
  hostelRoomCreateSchema,
  hostelRoomUpdateSchema,
);
export const hostelRoomController = {
  ...hostelRoomCrudController,
  update: async (req: Request, res: Response) => {
    const id = getAllocationId(req);
    const data = hostelRoomUpdateSchema.parse(req.body);
    res.json({ success: true, data: await updateHostelRoom(id, data) });
  },
};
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
export const studentHostelController = {
  ...studentHostelCrudController,
  create: async (req: Request, res: Response) => {
    const data = studentHostelCreateSchema.parse(req.body);
    res
      .status(201)
      .json({
        success: true,
        data: await createStudentHostelAllocation(data),
      });
  },
  update: async (req: Request, res: Response) => {
    const id = getAllocationId(req);
    const data = studentHostelUpdateSchema.parse(req.body);
    res.json({
      success: true,
      data: await updateStudentHostelAllocation(id, data),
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
