import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import type { timetableBatchCreateSchema } from "./routine.validation.js";

export const timetableService = createCrudService("Timetable");

type TimetableBatch = z.output<typeof timetableBatchCreateSchema>;

const minutes = (time: string) => {
  const [hours, mins] = time.split(":").map(Number);
  return hours * 60 + mins;
};

export const createTimetableBatch = (input: TimetableBatch) =>
  db.transaction(async (tx) => {
    const classRecord = await tx.orm.public.Class.first({ id: input.classId });
    if (!classRecord) throw new AppError(404, "Class not found");

    const assignments = await tx.orm.public.ClassSubject.where({
      classId: input.classId,
    }).all();
    const teacherBySubject = new Map(
      assignments.map((assignment) => [
        assignment.subjectId,
        assignment.teacherId,
      ]),
    );
    const existing = await tx.orm.public.Timetable.all();
    const pending: {
      classId: string;
      subjectId: string;
      teacherId: string;
      dayOfWeek: TimetableBatch["entries"][number]["dayOfWeek"];
      startTime: string;
      endTime: string;
      room: string | null;
    }[] = [];

    for (const entry of input.entries) {
      const teacherId = teacherBySubject.get(entry.subjectId);
      if (!teacherId) {
        throw new AppError(
          400,
          "Assign the selected subject and teacher to this class first",
        );
      }
      if (
        minutes(entry.startTime) < 0 ||
        minutes(entry.startTime) >= 24 * 60 ||
        minutes(entry.endTime) < 0 ||
        minutes(entry.endTime) >= 24 * 60 ||
        minutes(entry.endTime) <= minutes(entry.startTime)
      ) {
        throw new AppError(400, "The period end time must be after its start time");
      }

      const conflicts = [...existing, ...pending].find((record) => {
        if (record.dayOfWeek !== entry.dayOfWeek) return false;
        const overlaps =
          minutes(entry.startTime) < minutes(record.endTime) &&
          minutes(entry.endTime) > minutes(record.startTime);
        return overlaps && record.classId === input.classId;
      });
      if (conflicts) {
        throw new AppError(
          409,
          "The selected class already has a period at this time",
        );
      }
      pending.push({
        classId: input.classId,
        subjectId: entry.subjectId,
        teacherId,
        dayOfWeek: entry.dayOfWeek,
        startTime: entry.startTime,
        endTime: entry.endTime,
        room: entry.room ?? null,
      });
    }

    const created = [];
    for (const entry of pending) {
      created.push(await tx.orm.public.Timetable.create(entry));
    }
    return created;
  });
