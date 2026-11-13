import { Router } from "express";
import { mountCrudRoutes } from "../../common/crud";
import {
  feePaymentController,
  feeStructureController,
  studentFeeController,
} from "./fee.controller";

const router = Router();
mountCrudRoutes(router, "/structures", feeStructureController);
mountCrudRoutes(router, "/student-fees", studentFeeController);
mountCrudRoutes(router, "/payments", feePaymentController);

export default router;
