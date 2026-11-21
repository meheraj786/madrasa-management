import { createCrudController } from "../../common/crud.js";
import {
  examResultService,
  examScheduleService,
  examService,
} from "./exam.service.js";
import {
  examCreateSchema,
  examResultCreateSchema,
  examResultUpdateSchema,
  examScheduleCreateSchema,
  examScheduleUpdateSchema,
  examUpdateSchema,
} from "./exam.validation.js";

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
export const examScheduleController = createCrudController(
  examScheduleService,
  examScheduleCreateSchema,
  examScheduleUpdateSchema,
);
