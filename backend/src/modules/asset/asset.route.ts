import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import { assetController } from "./asset.controller.js";

const router = Router();
mountCrudRoutes(router, "/", assetController);

export default router;
