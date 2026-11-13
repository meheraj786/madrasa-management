import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import { donationController } from "./donation.controller";

const router = Router();
mountCrudRoutes(router, "/", donationController);

export default router;
