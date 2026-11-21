import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  studentController,
  studentListController,
  studentProfileController,
  studentStatsController,
} from "./student.controller.js";

const router = Router();
router.get("/stats", studentStatsController);
router.get("/", studentListController);
router.get("/:id/profile", studentProfileController);
router.get("/:id", studentController.get);
router.post("/", studentController.create);
router.patch("/:id", studentController.update);
router.delete("/:id", studentController.remove);

export default router;
