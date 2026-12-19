import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  classController,
  classDetailController,
  classEnrollmentController,
  classEnrollmentDeleteController,
  classEnrollmentUpdateController,
  classListController,
  classStatsController,
  classSubjectBatchCreateController,
  classSubjectController,
  classSubjectListController,
} from "./class.controller.js";

const router = Router();
router.get("/stats", classStatsController);
router.get("/subjects", classSubjectListController);
router.post("/subjects/batch", classSubjectBatchCreateController);
mountCrudRoutes(router, "/subjects", classSubjectController);
router.get("/", classListController);
router.get("/:id/detail", classDetailController);
router.post("/:id/enrollments", classEnrollmentController);
router.patch(
  "/:id/enrollments/:studentId",
  classEnrollmentUpdateController,
);
router.delete(
  "/:id/enrollments/:studentId",
  classEnrollmentDeleteController,
);
router.get("/:id", classController.get);
router.post("/", classController.create);
router.patch("/:id", classController.update);
router.delete("/:id", classController.remove);

export default router;
