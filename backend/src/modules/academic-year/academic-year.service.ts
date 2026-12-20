import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";

const academicYearCrud = createCrudService("AcademicYear");

const dateOnly = (value: Date | string | null | undefined) =>
  value == null
    ? null
    : value instanceof Date
      ? value.toISOString().slice(0, 10)
      : value.slice(0, 10);

export const academicYearService = {
  ...academicYearCrud,
  async list() {
    return db.orm.public.AcademicYear
      .orderBy((year) => year.name.desc())
      .all();
  },
  async create(rawInput: Record<string, unknown>) {
    const input = {
      ...rawInput,
      name: String(rawInput.name ?? "").trim(),
      startDate: dateOnly(rawInput.startDate as Date | string | null),
      endDate: dateOnly(rawInput.endDate as Date | string | null),
    };
    const existing = await db.orm.public.AcademicYear.first({
      name: input.name,
    });
    if (existing) throw new AppError(409, "Academic year already exists");
    return academicYearCrud.create(input);
  },
  async update(id: string, rawInput: Record<string, unknown>) {
    const input = {
      ...rawInput,
      ...(rawInput.name !== undefined
        ? { name: String(rawInput.name).trim() }
        : {}),
      ...(rawInput.startDate !== undefined
        ? { startDate: dateOnly(rawInput.startDate as Date | string | null) }
        : {}),
      ...(rawInput.endDate !== undefined
        ? { endDate: dateOnly(rawInput.endDate as Date | string | null) }
        : {}),
    };
    if (input.name) {
      const existing = await db.orm.public.AcademicYear.first({
        name: String(input.name),
      });
      if (existing && existing.id !== id) {
        throw new AppError(409, "Academic year already exists");
      }
    }
    return academicYearCrud.update(id, input);
  },
};

export const getAcademicYearSettings = async () => {
  let settings = await db.orm.public.InstitutionSettings
    .include("currentAcademicYear", (year) =>
      year.select("id", "name", "startDate", "endDate", "isActive"),
    )
    .first();
  if (!settings) {
    await db.orm.public.InstitutionSettings.create({});
    settings = await db.orm.public.InstitutionSettings
      .include("currentAcademicYear", (year) =>
        year.select("id", "name", "startDate", "endDate", "isActive"),
      )
      .first();
  }
  if (!settings) throw new AppError(500, "Institution settings could not be initialized");
  return settings;
};

export const updateAcademicYearSettings = async (
  currentAcademicYearId: string,
) => {
  const year = await db.orm.public.AcademicYear.first({
    id: currentAcademicYearId,
  });
  if (!year) throw new AppError(404, "Academic year not found");

  await db.orm.public.AcademicYear
    .where({ isActive: true })
    .update({ isActive: false });
  await db.orm.public.AcademicYear
    .where({ id: currentAcademicYearId })
    .update({ isActive: true });

  const existing = await db.orm.public.InstitutionSettings.first();
  if (existing) {
    await db.orm.public.InstitutionSettings
      .where({ id: existing.id })
      .update({ currentAcademicYearId });
  } else {
    await db.orm.public.InstitutionSettings.create({
      currentAcademicYearId,
    });
  }
  return getAcademicYearSettings();
};
