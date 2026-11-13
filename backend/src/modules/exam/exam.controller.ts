import { createCrudController } from "../../common/crud";
import { examResultService, examService } from "./exam.service";
import {
  examCreateSchema,
  examResultCreateSchema,
  examResultUpdateSchema,
  examUpdateSchema,
} from "./exam.validation";

export const examController = createCrudController(
  examService,
  examCreateSchema,
  examUpdateSchema,
);
export const examResultController = createCrudController(
  examResultService,
  examResultCreateSchema,
  examResultUpdateSchema,
);
