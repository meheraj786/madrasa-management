import { Router } from "express";
import {
  hostelRoomListController,
  hostelStatsController,
  hostelRoomController,
  studentHostelController,
  studentHostelListController,
} from "./hostel.controller.js";

const router = Router();
router.get("/stats", hostelStatsController);
router.get("/rooms", hostelRoomListController);
router.get("/rooms/:id", hostelRoomController.get);
router.post("/rooms", hostelRoomController.create);
router.patch("/rooms/:id", hostelRoomController.update);
router.delete("/rooms/:id", hostelRoomController.remove);
router.get("/allocations", studentHostelListController);
router.get("/allocations/:id", studentHostelController.get);
router.post("/allocations", studentHostelController.create);
router.patch("/allocations/:id", studentHostelController.update);
router.delete("/allocations/:id", studentHostelController.remove);

export default router;
