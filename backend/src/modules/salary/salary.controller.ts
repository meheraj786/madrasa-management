import { Request, Response } from "express";
import { z } from "zod";
import {
  createSalary,
  deleteSalary,
  getSalary,
  listSalaries,
  updateSalary,
} from "./salary.service.js";
import {
  salaryCreateSchema,
  salaryUpdateSchema,
} from "./salary.validation.js";

const getId = (req: Request) => z.uuid().parse(req.params["id"]);

export const salaryListController = async (req: Request, res: Response) => {
  const type =
    typeof req.query["type"] === "string"
      ? z.enum(["teacher", "staff"]).parse(req.query["type"])
      : undefined;
  res.json({ success: true, data: await listSalaries(type) });
};
export const salaryGetController = async (req: Request, res: Response) => {
  res.json({ success: true, data: await getSalary(getId(req)) });
};
export const salaryCreateController = async (req: Request, res: Response) => {
  const input = salaryCreateSchema.parse(req.body);
  res.status(201).json({ success: true, data: await createSalary(input) });
};
export const salaryUpdateController = async (req: Request, res: Response) => {
  const input = salaryUpdateSchema.parse(req.body);
  res.json({
    success: true,
    data: await updateSalary(getId(req), input),
  });
};
export const salaryDeleteController = async (req: Request, res: Response) => {
  await deleteSalary(getId(req));
  res.status(204).end();
};
