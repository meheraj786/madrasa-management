import { createCrudController } from "../../common/crud";
import { subjectService } from "./subject.service";
import { subjectCreateSchema, subjectUpdateSchema } from "./subject.validation";

export const subjectController = createCrudController(
  subjectService,
  subjectCreateSchema,
  subjectUpdateSchema,
);
