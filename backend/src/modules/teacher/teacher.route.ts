import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  teacherController,
  teacherListController,
  teacherStatsController,
} from "./teacher.controller.js";

const router = Router();
router.get("/stats", teacherStatsController);
router.get("/", teacherListController);
router.get("/:id", teacherController.get);
router.post("/", teacherController.create);
router.patch("/:id", teacherController.update);
router.delete("/:id", teacherController.remove);

export default router;
