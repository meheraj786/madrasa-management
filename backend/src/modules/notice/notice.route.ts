import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { noticeController } from "./notice.controller";

const router = Router();
mountCrudRoutes(router, "/", noticeController);

export default router;
