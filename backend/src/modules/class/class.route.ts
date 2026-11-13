import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { classController, classSubjectController } from "./class.controller";

const router = Router();
mountCrudRoutes(router, "/", classController);
mountCrudRoutes(router, "/subjects", classSubjectController);

export default router;
