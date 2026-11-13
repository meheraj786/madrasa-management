import { createCrudController } from "../../common/crud";
import { classService, classSubjectService } from "./class.service";
import {
  classCreateSchema,
  classSubjectCreateSchema,
  classSubjectUpdateSchema,
  classUpdateSchema,
} from "./class.validation";

export const classController = createCrudController(
  classService,
  classCreateSchema,
  classUpdateSchema,
);
export const classSubjectController = createCrudController(
  classSubjectService,
  classSubjectCreateSchema,
  classSubjectUpdateSchema,
);
