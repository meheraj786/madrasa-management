import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  academicYearController,
  academicYearSettingsController,
} from "./academic-year.controller.js";

const router = Router();
router.get("/settings", academicYearSettingsController.get);
router.put("/settings", academicYearSettingsController.update);
mountCrudRoutes(router, "/", academicYearController);

export default router;
