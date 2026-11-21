import { Request, Response } from "express";
import { z } from "zod";
import { Router } from "express";
import { AppError } from "../middlewares/errorHandler.js";
import { db } from "../prisma/db.js";

type CrudModel = {
  all(): PromiseLike<unknown[]>;
  aggregate(
    project: (aggregate: { count(): number }) => { total: number },
  ): PromiseLike<{ total: number }>;
  limit(limit: number): {
    offset(offset: number): { all(): PromiseLike<unknown[]> };
  };
  first(where: Record<string, unknown>): PromiseLike<unknown | null>;
  create(data: Record<string, unknown>): PromiseLike<unknown>;
  where(where: Record<string, unknown>): {
    update(data: Record<string, unknown>): PromiseLike<unknown>;
    delete(): PromiseLike<unknown>;
  };
};

export const createCrudService = (modelName: string) => {
  const model = (db.orm.public as unknown as Record<string, CrudModel>)[
    modelName
  ];

  if (!model) throw new Error(`Unknown Prisma model: ${modelName}`);

  return {
    list: (page: number, limit: number) =>
      model
        .limit(limit)
        .offset((page - 1) * limit)
        .all(),
    async count() {
      const result = await model.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      return result.total;
    },
    async get(id: string) {
      const record = await model.first({ id });
      if (!record) throw new AppError(404, "Record not found");
      return record;
    },
    create: (data: Record<string, unknown>) => model.create(data),
    async update(id: string, data: Record<string, unknown>) {
      const existing = await model.first({ id });
      if (!existing) throw new AppError(404, "Record not found");
      await model.where({ id }).update(data);
      return model.first({ id });
    },
    async remove(id: string) {
      const existing = await model.first({ id });
      if (!existing) throw new AppError(404, "Record not found");
      await model.where({ id }).delete();
      return existing;
    },
  };
};

export const createCrudController = (
  service: ReturnType<typeof createCrudService>,
  createSchema: z.ZodType,
  updateSchema: z.ZodType,
) => {
  const listQuerySchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  });
  const getId = (req: Request) => {
    const id = req.params["id"];
    const value = Array.isArray(id) ? id[0] : id;
    if (!value) throw new AppError(400, "A record id is required");
    const parsedId = z.uuid().safeParse(value);
    if (!parsedId.success) throw new AppError(400, "Record id must be a UUID");
    return parsedId.data;
  };

  return {
    list: async (req: Request, res: Response) => {
      const { page, limit } = listQuerySchema.parse(req.query);
      const [data, total] = await Promise.all([
        service.list(page, limit),
        service.count(),
      ]);
      res.json({
        success: true,
        data,
        pagination: {
          page,
          limit,
          total,
          pageCount: Math.ceil(total / limit),
        },
      });
    },
    get: async (req: Request, res: Response) => {
      res.json({ success: true, data: await service.get(getId(req)) });
    },
    create: async (req: Request, res: Response) => {
      const data = createSchema.parse(req.body) as Record<string, unknown>;
      res.status(201).json({ success: true, data: await service.create(data) });
    },
    update: async (req: Request, res: Response) => {
      const data = updateSchema.parse(req.body) as Record<string, unknown>;
      res.json({ success: true, data: await service.update(getId(req), data) });
    },
    remove: async (req: Request, res: Response) => {
      await service.remove(getId(req));
      res.status(204).end();
    },
  };
};

export const mountCrudRoutes = (
  router: Router,
  path: string,
  controller: ReturnType<typeof createCrudController>,
) => {
  const basePath = path === "/" ? "" : path;
  router.get(basePath || "/", controller.list);
  router.get(`${basePath}/:id`, controller.get);
  router.post(basePath || "/", controller.create);
  router.patch(`${basePath}/:id`, controller.update);
  router.delete(`${basePath}/:id`, controller.remove);
};

export const updateSchema = <T extends z.ZodRawShape>(schema: z.ZodObject<T>) =>
  schema.partial().refine((value) => Object.keys(value).length > 0, {
    message: "At least one field must be provided",
  });
