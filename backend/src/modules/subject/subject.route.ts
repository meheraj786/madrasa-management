import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { subjectController } from "./subject.controller";

const router = Router();
mountCrudRoutes(router, "/", subjectController);

export default router;
