import { createCrudService } from "../../common/crud.js";
import { AppError } from "../../middlewares/errorHandler.js";
import { db } from "../../prisma/db.js";

export const agendaService = createCrudService("Agenda");

export const getAgendaDetail = async (id: string) => {
  const agenda = await db.orm.public.Agenda.first({ id });
  if (!agenda) throw new AppError(404, "Agenda not found");

  const comments = await db.orm.public.AgendaComment.where({ agendaId: id })
    .include("admin", (admin) => admin.select("id", "name"))
    .orderBy((comment) => comment.createdAt.asc())
    .all();

  return { ...agenda, comments };
};

export const createAgendaComment = async (
  agendaId: string,
  adminId: string,
  comment: string,
) =>
  db.transaction(async (tx) => {
    const [agenda, admin] = await Promise.all([
      tx.orm.public.Agenda.first({ id: agendaId }),
      tx.orm.public.Admin.first({ id: adminId }),
    ]);
    if (!agenda) throw new AppError(404, "Agenda not found");
    if (!admin) throw new AppError(401, "Admin account no longer exists");

    return tx.orm.public.AgendaComment.create({
      agendaId,
      adminId,
      comment,
    });
  });

export const updateAgendaComment = async (
  agendaId: string,
  commentId: string,
  comment: string,
) => {
  const existing = await db.orm.public.AgendaComment.first({
    id: commentId,
    agendaId,
  });
  if (!existing) throw new AppError(404, "Agenda comment not found");

  await db.orm.public.AgendaComment.where({
    id: commentId,
    agendaId,
  }).update({ comment });
  return db.orm.public.AgendaComment.first({ id: commentId, agendaId });
};

export const deleteAgendaComment = async (
  agendaId: string,
  commentId: string,
) => {
  const existing = await db.orm.public.AgendaComment.first({
    id: commentId,
    agendaId,
  });
  if (!existing) throw new AppError(404, "Agenda comment not found");

  await db.orm.public.AgendaComment.where({
    id: commentId,
    agendaId,
  }).delete();
};
