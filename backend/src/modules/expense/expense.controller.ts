import { createCrudController } from "../../common/crud";
import { expenseService } from "./expense.service";
import { expenseCreateSchema, expenseUpdateSchema } from "./expense.validation";

export const expenseController = createCrudController(
  expenseService,
  expenseCreateSchema,
  expenseUpdateSchema,
);
