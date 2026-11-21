import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud.js";
import {
  feePaymentController,
  feeCollectionController,
  feeStructureController,
  studentFeeController,
} from "./fee.controller.js";

const router = Router();
router.post("/collect", feeCollectionController);
mountCrudRoutes(router, "/structures", feeStructureController);
mountCrudRoutes(router, "/student-fees", studentFeeController);
mountCrudRoutes(router, "/payments", feePaymentController);

export default router;
