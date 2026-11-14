import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud";
import { db } from "../../prisma/db";

export const hostelRoomService = createCrudService("HostelRoom");
export const studentHostelService = createCrudService("StudentHostel");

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
