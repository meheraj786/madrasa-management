import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import { expenseController } from "./expense.controller.js";

const router = Router();
mountCrudRoutes(router, "/", expenseController);

export default router;
