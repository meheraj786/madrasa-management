import { createCrudController } from "../../common/crud";
import { staffService } from "./staff.service";
import { staffCreateSchema, staffUpdateSchema } from "./staff.validation";

export const staffController = createCrudController(
  staffService,
  staffCreateSchema,
  staffUpdateSchema,
);
