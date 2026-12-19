import { or } from "@prisma/orm-postgres/orm-client";
import { createCrudService } from "../../common/crud.js";
import { db } from "../../prisma/db.js";

export const subjectService = createCrudService("Subject");

export type SubjectListQuery = {
  page: number;
  limit: number;
  q?: string;
  type?:
    | "general"
    | "islamic"
    | "hifz"
    | "quran"
    | "akaid"
    | "masayel"
    | "sirat"
    | "ferake_batila"
    | "dua"
    | "bishoy_vittik_taleem"
    | "tajbid_mashk"
    | "darse_quran"
    | "bishoy_vittik_muhajra";
};

const subjectCollection = (
  filters: Omit<SubjectListQuery, "page" | "limit">,
) => {
  let subjects = db.orm.public.Subject;
  if (filters.q) {
    const pattern = `%${filters.q}%`;
    subjects = subjects.where((record) =>
      or(record.name.ilike(pattern), record.code.ilike(pattern)),
    );
  }
  if (filters.type) subjects = subjects.where({ type: filters.type });
  return subjects;
};

export const listSubjects = async ({
  page,
  limit,
  ...filters
}: SubjectListQuery) => {
  const subjects = subjectCollection(filters);
  const [data, aggregate] = await Promise.all([
    subjects
      .orderBy((record) => record.createdAt.desc())
      .limit(limit)
      .offset((page - 1) * limit)
      .all(),
    subjects.aggregate((result) => ({ total: result.count() })),
  ]);
  return { data, total: aggregate.total, page, limit };
};

export const getSubjectStats = async () => {
  const [all, general, islamic, hifz, assignments] = await Promise.all([
    db.orm.public.Subject.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Subject.where({ type: "general" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Subject.where({ type: "islamic" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.Subject.where({ type: "hifz" }).aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
    db.orm.public.ClassSubject.aggregate((aggregate) => ({
      total: aggregate.count(),
    })),
  ]);
  return {
    total: all.total,
    general: general.total,
    islamic: islamic.total,
    hifz: hifz.total,
    assignments: assignments.total,
  };
};
