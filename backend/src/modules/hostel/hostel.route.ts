import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  hostelRoomController,
  studentHostelController,
} from "./hostel.controller";

const router = Router();
mountCrudRoutes(router, "/rooms", hostelRoomController);
mountCrudRoutes(router, "/allocations", studentHostelController);

export default router;
