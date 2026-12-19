import { Router } from "express";
import {
  lifetimeMemberCollectionController,
  lifetimeMemberCollectionListController,
  lifetimeMemberCrudController,
  lifetimeMemberListController,
} from "./lifetime-member.controller.js";

const router = Router();
router.get("/", lifetimeMemberListController);
router.get("/collections", lifetimeMemberCollectionListController);
router.get("/:id", lifetimeMemberCrudController.get);
router.post("/", lifetimeMemberCrudController.create);
router.patch("/:id", lifetimeMemberCrudController.update);
router.delete("/:id", lifetimeMemberCrudController.remove);
router.post("/collect", lifetimeMemberCollectionController);

export default router;
