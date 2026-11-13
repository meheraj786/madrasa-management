import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { timetableController } from "./routine.controller";

const router = Router();
mountCrudRoutes(router, "/", timetableController);

export default router;
