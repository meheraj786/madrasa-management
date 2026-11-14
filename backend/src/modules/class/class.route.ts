import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  classController,
  classListController,
  classStatsController,
  classSubjectController,
} from "./class.controller";

const router = Router();
router.get("/stats", classStatsController);
mountCrudRoutes(router, "/subjects", classSubjectController);
router.get("/", classListController);
router.get("/:id", classController.get);
router.post("/", classController.create);
router.patch("/:id", classController.update);
router.delete("/:id", classController.remove);

export default router;
