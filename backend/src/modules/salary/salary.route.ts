import { Router } from "express";
import {
  salaryCreateController,
  salaryDeleteController,
  salaryGetController,
  salaryListController,
  salaryUpdateController,
} from "./salary.controller.js";

const router = Router();
router.get("/", salaryListController);
router.get("/:id", salaryGetController);
router.post("/", salaryCreateController);
router.patch("/:id", salaryUpdateController);
router.delete("/:id", salaryDeleteController);

export default router;
