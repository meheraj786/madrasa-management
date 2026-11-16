import { createCrudController } from "../../common/crud";
import {
  examResultService,
  examScheduleService,
  examService,
} from "./exam.service";
import {
  examCreateSchema,
  examResultCreateSchema,
  examResultUpdateSchema,
  examScheduleCreateSchema,
  examScheduleUpdateSchema,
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
export const examScheduleController = createCrudController(
  examScheduleService,
  examScheduleCreateSchema,
  examScheduleUpdateSchema,
);
