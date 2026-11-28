import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import { libraryController } from "./library.controller.js";

const router = Router();
mountCrudRoutes(router, "/", libraryController);

export default router;
