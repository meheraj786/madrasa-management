import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import {
  changePasswordController,
  loginController,
  logoutController,
  meController,
} from "./auth.controller.js";

const router = Router();

router.post("/login", loginController);
router.get("/me", requireAuth, meController);
router.post("/logout", logoutController);
router.post("/change-password", requireAuth, changePasswordController);

export default router;
