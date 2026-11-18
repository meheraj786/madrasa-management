import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth";
import {
  changePasswordController,
  loginController,
  logoutController,
  meController,
} from "./auth.controller";

const router = Router();

router.post("/login", loginController);
router.get("/me", requireAuth, meController);
router.post("/logout", logoutController);
router.post("/change-password", requireAuth, changePasswordController);

export default router;
