import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  imdadMonthlyRecordController,
  imdadStudentCreateController,
  imdadStudentDeleteController,
  imdadStudentListController,
  imdadStudentUpdateController,
} from "./imdad.controller.js";

const router = Router();
router.get("/students", imdadStudentListController);
router.post("/students", imdadStudentCreateController);
router.patch("/students/:studentId", imdadStudentUpdateController);
router.delete("/students/:studentId", imdadStudentDeleteController);
mountCrudRoutes(router, "/records", imdadMonthlyRecordController);

export default router;
