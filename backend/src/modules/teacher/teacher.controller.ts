import { createCrudController } from "../../common/crud";
import { teacherService } from "./teacher.service";
import { teacherCreateSchema, teacherUpdateSchema } from "./teacher.validation";

export const teacherController = createCrudController(
  teacherService,
  teacherCreateSchema,
  teacherUpdateSchema,
);
