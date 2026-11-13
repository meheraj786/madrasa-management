import type {
  ApiEnvelope,
  EntityMetadata,
  PaginatedData,
  PaginationQuery,
} from "@/validators/common";
import { apiClient } from "./api-client";

export type CrudApi<
  TRecord extends EntityMetadata,
  TCreate extends object,
  TUpdate extends object,
> = {
  list: (query?: PaginationQuery) => Promise<PaginatedData<TRecord>>;
  get: (id: string) => Promise<TRecord>;
  create: (input: TCreate) => Promise<TRecord>;
  update: (id: string, input: TUpdate) => Promise<TRecord>;
  remove: (id: string) => Promise<void>;
};

export function createCrudApi<
  TRecord extends EntityMetadata,
  TCreate extends object,
  TUpdate extends object,
>(path: string): CrudApi<TRecord, TCreate, TUpdate> {
  return {
    async list(query = {}) {
      const { data } = await apiClient.get<
        ApiEnvelope<TRecord[]> & {
          pagination: PaginatedData<TRecord>["pagination"];
        }
      >(path, { params: query });
      return { data: data.data, pagination: data.pagination };
    },
    async get(id) {
      const { data } = await apiClient.get<ApiEnvelope<TRecord>>(
        `${path}/${id}`,
      );
      return data.data;
    },
    async create(input) {
      const { data } = await apiClient.post<ApiEnvelope<TRecord>>(path, input);
      return data.data;
    },
    async update(id, input) {
      const { data } = await apiClient.patch<ApiEnvelope<TRecord>>(
        `${path}/${id}`,
        input,
      );
      return data.data;
    },
    async remove(id) {
      await apiClient.delete(`${path}/${id}`);
    },
  };
}
