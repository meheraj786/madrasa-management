import type { Request, Response } from "express";
import { createCrudController } from "../../common/crud.js";
import {
  collectFee,
  feePaymentService,
  feeStructureService,
  studentFeeService,
} from "./fee.service.js";
import {
  feePaymentCreateSchema,
  feePaymentUpdateSchema,
  feeCollectionCreateSchema,
  feeStructureCreateSchema,
  feeStructureUpdateSchema,
  studentFeeCreateSchema,
  studentFeeUpdateSchema,
} from "./fee.validation.js";

export const feeStructureController = createCrudController(
  feeStructureService,
  feeStructureCreateSchema,
  feeStructureUpdateSchema,
);
export const studentFeeController = createCrudController(
  studentFeeService,
  studentFeeCreateSchema,
  studentFeeUpdateSchema,
);
export const feePaymentController = createCrudController(
  feePaymentService,
  feePaymentCreateSchema,
  feePaymentUpdateSchema,
);

export const feeCollectionController = async (req: Request, res: Response) => {
  const input = feeCollectionCreateSchema.parse(req.body);
  const data = await collectFee(input);
  res.status(201).json({ success: true, data });
};
