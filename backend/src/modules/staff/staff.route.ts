import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { staffController } from "./staff.controller";

const router = Router();
mountCrudRoutes(router, "/", staffController);

export default router;
