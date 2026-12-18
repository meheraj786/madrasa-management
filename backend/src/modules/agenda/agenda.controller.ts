import { Request, Response } from "express";
import { z } from "zod";
import { createCrudController } from "../../common/crud.js";
import {
  agendaService,
  createAgendaComment,
  deleteAgendaComment,
  getAgendaDetail,
  updateAgendaComment,
} from "./agenda.service.js";
import {
  agendaCommentCreateSchema,
  agendaCommentUpdateSchema,
  agendaCreateSchema,
  agendaUpdateSchema,
} from "./agenda.validation.js";

export const agendaCrudController = createCrudController(
  agendaService,
  agendaCreateSchema,
  agendaUpdateSchema,
);

const getUuidParam = (req: Request, key: string) =>
  z.uuid().parse(req.params[key]);

export const agendaDetailController = async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: await getAgendaDetail(getUuidParam(req, "id")),
  });
};

export const agendaCommentCreateController = async (
  req: Request,
  res: Response,
) => {
  const input = agendaCommentCreateSchema.parse(req.body);
  const data = await createAgendaComment(
    getUuidParam(req, "id"),
    req.adminId!,
    input.comment,
  );
  res.status(201).json({ success: true, data });
};

export const agendaCommentUpdateController = async (
  req: Request,
  res: Response,
) => {
  const input = agendaCommentUpdateSchema.parse(req.body);
  const data = await updateAgendaComment(
    getUuidParam(req, "id"),
    getUuidParam(req, "commentId"),
    input.comment,
  );
  res.json({ success: true, data });
};

export const agendaCommentDeleteController = async (
  req: Request,
  res: Response,
) => {
  await deleteAgendaComment(
    getUuidParam(req, "id"),
    getUuidParam(req, "commentId"),
  );
  res.status(204).end();
};
