import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import { donationController } from "./donation.controller.js";

const router = Router();
mountCrudRoutes(router, "/", donationController);

export default router;
