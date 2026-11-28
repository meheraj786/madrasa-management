import { createCrudController } from "../../common/crud.js";
import { assetService } from "./asset.service.js";
import { assetCreateSchema, assetUpdateSchema } from "./asset.validation.js";

export const assetController = createCrudController(
  assetService,
  assetCreateSchema,
  assetUpdateSchema,
);
