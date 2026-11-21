import { createCrudController } from "../../common/crud.js";
import { donationService } from "./donation.service.js";
import {
  donationCreateSchema,
  donationUpdateSchema,
} from "./donation.validation.js";

export const donationController = createCrudController(
  donationService,
  donationCreateSchema,
  donationUpdateSchema,
);
