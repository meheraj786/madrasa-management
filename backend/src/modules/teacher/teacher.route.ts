import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { teacherController } from "./teacher.controller";

const router = Router();
mountCrudRoutes(router, "/", teacherController);

export default router;
