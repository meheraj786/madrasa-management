import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";
import type { z } from "zod";
import type {
  hostelRoomUpdateSchema,
  studentHostelCreateSchema,
  studentHostelUpdateSchema,
} from "./hostel.validation.js";

export const hostelRoomService = createCrudService("HostelRoom");
export const studentHostelService = createCrudService("StudentHostel");

type StudentHostelCreate = z.output<typeof studentHostelCreateSchema>;
type StudentHostelUpdate = z.output<typeof studentHostelUpdateSchema>;
type HostelRoomUpdate = z.output<typeof hostelRoomUpdateSchema>;

export const updateHostelRoom = (id: string, input: HostelRoomUpdate) =>
  db.transaction(async (tx) => {
    const room = await tx.orm.public.HostelRoom.where({ id })
      .forNoKeyUpdate()
      .first();
    if (!room) throw new AppError(404, "Record not found");

    const allocations = await tx.orm.public.StudentHostel.where({
      roomId: id,
      isActive: true,
    }).all();
    const nextCapacity = input.capacity ?? room.capacity;
    if (nextCapacity < allocations.length) {
      throw new AppError(
        409,
        `Room capacity cannot be less than its ${allocations.length} active allocations`,
      );
    }

    await tx.orm.public.HostelRoom.where({ id }).update(input);
    return tx.orm.public.HostelRoom.first({ id });
  });

const toDateString = (date: Date) => date.toISOString().slice(0, 10);

const assertResidentialStudent = (
  student: Awaited<ReturnType<typeof db.orm.public.Student.first>>,
) => {
  if (!student || !student.isActive) {
    throw new AppError(400, "Active student not found");
  }
  if (student.residentialType !== "residential") {
    throw new AppError(
      400,
      "Only residential students can be allocated to hostel rooms",
    );
  }
};

export const createStudentHostelAllocation = (
  input: StudentHostelCreate,
) =>
  db.transaction(async (tx) => {
    const student = await tx.orm.public.Student.where({
      id: input.studentId,
    })
      .forNoKeyUpdate()
      .first();
    assertResidentialStudent(student);

    const room = await tx.orm.public.HostelRoom.where({ id: input.roomId })
      .forNoKeyUpdate()
      .first();
    if (!room) throw new AppError(404, "Hostel room not found");

    const isActive = input.isActive ?? true;
    if (isActive) {
      if (!room.isActive) {
        throw new AppError(409, "Cannot allocate a student to an inactive room");
      }

      const studentAllocations = await tx.orm.public.StudentHostel.where({
        studentId: input.studentId,
        isActive: true,
      }).all();
      if (studentAllocations.length > 0) {
        throw new AppError(409, "Student already has an active hostel allocation");
      }

      const roomAllocations = await tx.orm.public.StudentHostel.where({
        roomId: input.roomId,
        isActive: true,
      }).all();
      if (roomAllocations.length >= room.capacity) {
        throw new AppError(409, "Hostel room has reached its capacity");
      }
    }

    return tx.orm.public.StudentHostel.create({
      studentId: input.studentId,
      roomId: input.roomId,
      bedNumber: input.bedNumber,
      allocatedDate: toDateString(input.allocatedDate),
      releaseDate: input.releaseDate ? toDateString(input.releaseDate) : null,
      isActive,
    });
  });

export const updateStudentHostelAllocation = (
  id: string,
  input: StudentHostelUpdate,
) =>
  db.transaction(async (tx) => {
    const existing = await tx.orm.public.StudentHostel.where({ id })
      .forUpdate()
      .first();
    if (!existing) throw new AppError(404, "Record not found");

    const nextStudentId = input.studentId ?? existing.studentId;
    const nextRoomId = input.roomId ?? existing.roomId;
    const nextIsActive = input.isActive ?? existing.isActive;
    const studentIds = [...new Set([existing.studentId, nextStudentId])].sort();
    for (const studentId of studentIds) {
      await tx.orm.public.Student.where({ id: studentId })
        .forNoKeyUpdate()
        .first();
    }

    const roomIds = [...new Set([existing.roomId, nextRoomId])].sort();
    for (const roomId of roomIds) {
      await tx.orm.public.HostelRoom.where({ id: roomId })
        .forNoKeyUpdate()
        .first();
    }

    const student = await tx.orm.public.Student.first({ id: nextStudentId });
    if (nextIsActive || nextStudentId !== existing.studentId) {
      assertResidentialStudent(student);
    } else if (!student) {
      throw new AppError(404, "Student not found");
    }

    const room = await tx.orm.public.HostelRoom.first({ id: nextRoomId });
    if (!room) throw new AppError(404, "Hostel room not found");

    if (nextIsActive) {
      const studentAllocations = await tx.orm.public.StudentHostel.where({
        studentId: nextStudentId,
        isActive: true,
      }).all();
      if (studentAllocations.some((allocation) => allocation.id !== id)) {
        throw new AppError(409, "Student already has an active hostel allocation");
      }

      if (!room.isActive) {
        throw new AppError(409, "Cannot allocate a student to an inactive room");
      }

      const needsRoomSlot =
        !existing.isActive || existing.roomId !== nextRoomId;
      if (needsRoomSlot) {
        const roomAllocations = await tx.orm.public.StudentHostel.where({
          roomId: nextRoomId,
          isActive: true,
        }).all();
        if (roomAllocations.length >= room.capacity) {
          throw new AppError(409, "Hostel room has reached its capacity");
        }
      }
    }

    await tx.orm.public.StudentHostel.where({ id }).update({
      ...(input.studentId !== undefined ? { studentId: input.studentId } : {}),
      ...(input.roomId !== undefined ? { roomId: input.roomId } : {}),
      ...(input.bedNumber !== undefined ? { bedNumber: input.bedNumber } : {}),
      ...(input.allocatedDate !== undefined
        ? { allocatedDate: toDateString(input.allocatedDate) }
        : {}),
      ...(input.releaseDate !== undefined
        ? {
            releaseDate: input.releaseDate
              ? toDateString(input.releaseDate)
              : null,
          }
        : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
    });

    return tx.orm.public.StudentHostel.first({ id });
  });

type RoomListQuery = {
  page: number;
  limit: number;
  q?: string;
  floor?: string;
  isActive?: boolean;
};

const roomCollection = (filters: Omit<RoomListQuery, "page" | "limit">) => {
  let rooms = db.orm.public.HostelRoom;
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    rooms = rooms.where((room) =>
      or(room.roomNumber.ilike(pattern), room.floor.ilike(pattern)),
    );
  }
  if (filters.floor)
    rooms = rooms.where((room) => room.floor.ilike(`%${filters.floor}%`));
  if (filters.isActive !== undefined)
    rooms = rooms.where({ isActive: filters.isActive });
  return rooms;
};

export const listHostelRooms = async ({
  page,
  limit,
  ...filters
}: RoomListQuery) => {
  const rooms = roomCollection(filters);
  const [data, aggregate] = await Promise.all([
    rooms
      .include("allocations", (allocations) =>
        allocations.where({ isActive: true }).count(),
      )
      .orderBy((room) => room.roomNumber.asc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    rooms.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

type AllocationListQuery = {
  page: number;
  limit: number;
  q?: string;
  roomId?: string;
  isActive?: boolean;
};

const allocationCollection = (
  filters: Omit<AllocationListQuery, "page" | "limit">,
  matchingStudentIds: string[] = [],
) => {
  let allocations = db.orm.public.StudentHostel;
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    allocations = allocations.where((allocation) =>
      or(
        allocation.bedNumber.ilike(pattern),
        allocation.studentId.in(matchingStudentIds),
      ),
    );
  }
  if (filters.roomId)
    allocations = allocations.where({ roomId: filters.roomId });
  if (filters.isActive !== undefined)
    allocations = allocations.where({ isActive: filters.isActive });
  return allocations;
};

export const listStudentHostel = async ({
  page,
  limit,
  ...filters
}: AllocationListQuery) => {
  const matchingStudentIds = filters.q
    ? (
        await db.orm.public.Student.where((student) =>
          or(
            student.name.ilike(`%${filters.q}%`),
            student.nameBn.ilike(`%${filters.q}%`),
            student.studentId.ilike(`%${filters.q}%`),
          ),
        )
          .select("id")
          .all()
      ).map((student) => student.id)
    : [];
  const allocations = allocationCollection(filters, matchingStudentIds);
  const [data, aggregate] = await Promise.all([
    allocations
      .include("student", (student) =>
        student.select(
          "id",
          "studentId",
          "name",
          "nameBn",
          "guardianPhone",
          "residentialType",
        ),
      )
      .include("room", (room) =>
        room.select("id", "roomNumber", "floor", "capacity"),
      )
      .orderBy((allocation) => allocation.allocatedDate.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    allocations.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

export const getHostelStats = async () => {
  const [rooms, activeRooms, capacity, activeAllocations, inactiveAllocations] =
    await Promise.all([
      db.orm.public.HostelRoom.aggregate((aggregate) => ({
        total: aggregate.count(),
      })),
      db.orm.public.HostelRoom.where({ isActive: true }).aggregate(
        (aggregate) => ({ total: aggregate.count() }),
      ),
      db.orm.public.HostelRoom.aggregate((aggregate) => ({
        total: aggregate.sum("capacity"),
      })),
      db.orm.public.StudentHostel.where({ isActive: true }).aggregate(
        (aggregate) => ({ total: aggregate.count() }),
      ),
      db.orm.public.StudentHostel.where({ isActive: false }).aggregate(
        (aggregate) => ({ total: aggregate.count() }),
      ),
    ]);
  const totalBeds = capacity.total ?? 0;
  return {
    totalRooms: rooms.total,
    activeRooms: activeRooms.total,
    totalBeds,
    occupiedBeds: activeAllocations.total,
    availableBeds: Math.max(totalBeds - activeAllocations.total, 0),
    inactiveAllocations: inactiveAllocations.total,
    occupancyPercentage: totalBeds
      ? Math.round((activeAllocations.total / totalBeds) * 1000) / 10
      : 0,
  };
};
