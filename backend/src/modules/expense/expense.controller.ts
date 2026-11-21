import { createCrudController } from "../../common/crud.js";
import { expenseService } from "./expense.service.js";
import { expenseCreateSchema, expenseUpdateSchema } from "./expense.validation.js";

export const expenseController = createCrudController(
  expenseService,
  expenseCreateSchema,
  expenseUpdateSchema,
);
