import { createCrudController } from "../../common/crud.js";
import { staffService } from "./staff.service.js";
import { staffCreateSchema, staffUpdateSchema } from "./staff.validation.js";

export const staffController = createCrudController(
  staffService,
  staffCreateSchema,
  staffUpdateSchema,
);
