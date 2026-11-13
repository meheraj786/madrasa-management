import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { expenseController } from "./expense.controller";

const router = Router();
mountCrudRoutes(router, "/", expenseController);

export default router;
