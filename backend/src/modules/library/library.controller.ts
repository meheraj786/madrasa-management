import { createCrudController } from "../../common/crud.js";
import { libraryService } from "./library.service.js";
import {
  libraryBookCreateSchema,
  libraryBookUpdateSchema,
} from "./library.validation.js";

export const libraryController = createCrudController(
  libraryService,
  libraryBookCreateSchema,
  libraryBookUpdateSchema,
);
