import { createCrudController } from "../../common/crud";
import {
  feePaymentService,
  feeStructureService,
  studentFeeService,
} from "./fee.service";
import {
  feePaymentCreateSchema,
  feePaymentUpdateSchema,
  feeStructureCreateSchema,
  feeStructureUpdateSchema,
  studentFeeCreateSchema,
  studentFeeUpdateSchema,
} from "./fee.validation";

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
