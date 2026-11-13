import { z } from "zod";

export const uuidSchema = z.uuid();
export const dateSchema = z.iso.date();
export const dateTimeSchema = z.iso.datetime();
export const timeSchema = z.string().regex(/^\d{2}:\d{2}(?::\d{2})?$/);

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  total: z.number().int().nonnegative(),
  pageCount: z.number().int().nonnegative(),
});

export type PaginationQuery = {
  page?: number;
  limit?: number;
  [key: string]: string | number | boolean | undefined;
};
export type Pagination = z.output<typeof paginationSchema>;

export type ApiEnvelope<T> = {
  success: boolean;
  message?: string;
  data: T;
};

export type PaginatedData<T> = {
  data: T[];
  pagination: Pagination;
};

export type EntityMetadata = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
};
