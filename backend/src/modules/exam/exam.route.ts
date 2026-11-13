import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { examController, examResultController } from "./exam.controller";

const router = Router();
mountCrudRoutes(router, "/", examController);
mountCrudRoutes(router, "/results", examResultController);

export default router;
