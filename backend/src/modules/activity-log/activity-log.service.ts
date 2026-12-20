import { db } from "../../prisma/db.js";

export const listActivityLogs = async (page: number, limit: number) => {
  const [data, count] = await Promise.all([
    db.orm.public.ActivityLog.orderBy((record) =>
      record.createdAt.desc(),
    )
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    db.orm.public.ActivityLog.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total: count.total,
      pageCount: Math.ceil(count.total / limit),
    },
  };
};
