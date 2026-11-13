import { createCrudController } from "../../common/crud";
import { timetableService } from "./routine.service";
import {
  timetableCreateSchema,
  timetableUpdateSchema,
} from "./routine.validation";

export const timetableController = createCrudController(
  timetableService,
  timetableCreateSchema,
  timetableUpdateSchema,
);
