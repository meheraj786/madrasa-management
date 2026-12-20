import { Router } from "express";
import { requireAuth } from "../../middlewares/requireAuth.js";
import {
  adminCreateController,
  adminDeleteController,
  adminListController,
  adminUpdateController,
  changePasswordController,
  loginController,
  logoutController,
  meController,
} from "./auth.controller.js";
import { requireSuperAdmin } from "./permissions.js";

const router = Router();

router.post("/login", loginController);
router.get("/me", requireAuth, meController);
router.post("/logout", logoutController);
router.post("/change-password", requireAuth, changePasswordController);
router.get("/admins", requireAuth, requireSuperAdmin, adminListController);
router.post("/admins", requireAuth, requireSuperAdmin, adminCreateController);
router.patch("/admins/:id", requireAuth, requireSuperAdmin, adminUpdateController);
router.delete("/admins/:id", requireAuth, requireSuperAdmin, adminDeleteController);

export default router;
