import { createCrudController } from "../../common/crud";
import { studentService } from "./student.service";
import { studentCreateSchema, studentUpdateSchema } from "./student.validation";

export const studentController = createCrudController(
  studentService,
  studentCreateSchema,
  studentUpdateSchema,
);
