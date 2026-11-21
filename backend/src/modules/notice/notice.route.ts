import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import { noticeController } from "./notice.controller.js";

const router = Router();
mountCrudRoutes(router, "/", noticeController);

export default router;
