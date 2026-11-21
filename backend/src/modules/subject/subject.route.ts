import { Router } from "express";
import {
  subjectController,
  subjectListController,
  subjectStatsController,
} from "./subject.controller.js";

const router = Router();
router.get("/stats", subjectStatsController);
router.get("/", subjectListController);
router.get("/:id", subjectController.get);
router.post("/", subjectController.create);
router.patch("/:id", subjectController.update);
router.delete("/:id", subjectController.remove);

export default router;
