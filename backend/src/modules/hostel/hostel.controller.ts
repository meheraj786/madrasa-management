import { createCrudController } from "../../common/crud";
import { hostelRoomService, studentHostelService } from "./hostel.service";
import {
  hostelRoomCreateSchema,
  hostelRoomUpdateSchema,
  studentHostelCreateSchema,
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
