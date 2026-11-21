import { createCrudController } from "../../common/crud.js";
import { noticeService } from "./notice.service.js";
import { noticeCreateSchema, noticeUpdateSchema } from "./notice.validation.js";

export const noticeController = createCrudController(
  noticeService,
  noticeCreateSchema,
  noticeUpdateSchema,
);
