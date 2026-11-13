import { createCrudController } from "../../common/crud";
import { donationService } from "./donation.service";
import {
  donationCreateSchema,
  donationUpdateSchema,
} from "./donation.validation";

export const donationController = createCrudController(
  donationService,
  donationCreateSchema,
  donationUpdateSchema,
);
