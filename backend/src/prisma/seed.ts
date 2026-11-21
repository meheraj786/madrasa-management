import bcrypt from "bcryptjs";
import { db } from "./db.js";

const seedAdmin = async () => {
  const {
    SEED_ADMIN_NAME,
    SEED_ADMIN_EMAIL,
    SEED_ADMIN_PASSWORD,
    SEED_ADMIN_PHONE,
  } = process.env;
  if (
    !SEED_ADMIN_NAME ||
    !SEED_ADMIN_EMAIL ||
    !SEED_ADMIN_PASSWORD ||
    !SEED_ADMIN_PHONE
  ) {
    throw new Error(
      "Set SEED_ADMIN_NAME, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD, and SEED_ADMIN_PHONE",
    );
  }
  if (SEED_ADMIN_PASSWORD.length < 12) {
    throw new Error("SEED_ADMIN_PASSWORD must contain at least 12 characters");
  }

  const admins = await db.orm.public.Admin.all();
  if (admins.length > 0) {
    console.log("An admin already exists; seed skipped.");
    return;
  }

  await db.orm.public.Admin.create({
    name: SEED_ADMIN_NAME,
    email: SEED_ADMIN_EMAIL.toLowerCase(),
    password: await bcrypt.hash(SEED_ADMIN_PASSWORD, 12),
    phone: SEED_ADMIN_PHONE,
  });
  console.log("Initial admin created.");
};

seedAdmin()
  .catch((error: unknown) => {
    console.error("Admin seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
