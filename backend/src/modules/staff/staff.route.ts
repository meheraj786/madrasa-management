import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import { staffController } from "./staff.controller.js";

const router = Router();
mountCrudRoutes(router, "/", staffController);

export default router;
