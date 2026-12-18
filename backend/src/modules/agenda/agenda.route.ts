import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  agendaCommentCreateController,
  agendaCommentDeleteController,
  agendaCommentUpdateController,
  agendaCrudController,
  agendaDetailController,
} from "./agenda.controller.js";

const router = Router();
mountCrudRoutes(router, "/", agendaCrudController);
router.get("/:id/detail", agendaDetailController);
router.post("/:id/comments", agendaCommentCreateController);
router.patch(
  "/:id/comments/:commentId",
  agendaCommentUpdateController,
);
router.delete(
  "/:id/comments/:commentId",
  agendaCommentDeleteController,
);

export default router;
