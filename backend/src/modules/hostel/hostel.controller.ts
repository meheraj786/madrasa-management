import { Request, Response } from "express";
import { createCrudController } from "../../common/crud";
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
export const studentHostelController = createCrudController(
  studentHostelService,
  studentHostelCreateSchema,
  studentHostelUpdateSchema,
);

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
