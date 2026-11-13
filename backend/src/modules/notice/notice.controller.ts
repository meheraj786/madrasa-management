import { createCrudController } from "../../common/crud";
import { noticeService } from "./notice.service";
import { noticeCreateSchema, noticeUpdateSchema } from "./notice.validation";

export const noticeController = createCrudController(
  noticeService,
  noticeCreateSchema,
  noticeUpdateSchema,
);
