import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";

const donationCrudService = createCrudService("Donation");

export const donationService = {
  ...donationCrudService,
  async update(id: string, input: Record<string, unknown>) {
    if (input.donationType === "member_fee") {
      const existing = await db.orm.public.Donation.first({ id });
      if (!existing) throw new AppError(404, "Record not found");
      if (existing.donationType !== "member_fee") {
        throw new AppError(
          400,
          "Member contributions must be recorded in the lifetime members module",
        );
      }
    }
    return donationCrudService.update(id, input);
  },
};
