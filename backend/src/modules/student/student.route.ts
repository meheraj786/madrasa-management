import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { studentController } from "./student.controller";

const router = Router();
mountCrudRoutes(router, "/", studentController);

export default router;
