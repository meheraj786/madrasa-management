import { Request, Response } from "express";
import { z } from "zod";
import { createCrudController } from "../../common/crud.js";
import {
  collectLifetimeMemberContributions,
  lifetimeMemberService,
} from "./lifetime-member.service.js";
import {
  lifetimeMemberCollectionSchema,
  lifetimeMemberCreateSchema,
  lifetimeMemberUpdateSchema,
} from "./lifetime-member.validation.js";

export const lifetimeMemberCrudController = createCrudController(
  lifetimeMemberService,
  lifetimeMemberCreateSchema,
  lifetimeMemberUpdateSchema,
);

export const lifetimeMemberListController = async (
  _req: Request,
  res: Response,
) => {
  res.json({ success: true, data: await lifetimeMemberService.list() });
};

export const lifetimeMemberCollectionListController = async (
  _req: Request,
  res: Response,
) => {
  res.json({
    success: true,
    data: await lifetimeMemberService.listCollections(),
  });
};

export const lifetimeMemberCollectionController = async (
  req: Request,
  res: Response,
) => {
  const input = lifetimeMemberCollectionSchema.parse(req.body);
  const data = await collectLifetimeMemberContributions(input);
  res.status(201).json({ success: true, data });
};

export const lifetimeMemberId = (req: Request) =>
  z.uuid().parse(req.params["id"]);
