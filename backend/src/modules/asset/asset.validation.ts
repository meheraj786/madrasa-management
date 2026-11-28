import { z } from "zod";
import { updateSchema as makeUpdateSchema } from "../../common/crud.js";

export const assetCategories = [
  "আসবাবপত্র",
  "অফিস সরঞ্জাম",
  "লাইব্রেরি সরঞ্জাম",
  "রান্নাঘরের সামগ্রী",
  "আবাসন সামগ্রী",
  "বিদ্যুৎ ও ইলেকট্রনিক্স",
  "পরিচ্ছন্নতা সরঞ্জাম",
  "নামাজ ও ইবাদত সামগ্রী",
  "শিক্ষা উপকরণ",
  "নির্মাণ ও অন্যান্য",
] as const;

export const assetCreateSchema = z.object({
  name: z.string().trim().min(1),
  category: z.enum(assetCategories),
  activeQuantity: z.coerce.number().int().nonnegative(),
  inactiveQuantity: z.coerce.number().int().nonnegative(),
  repairableQuantity: z.coerce.number().int().nonnegative(),
  purchaseDate: z.coerce.date(),
  storageLocation: z.string().trim().min(1),
  comments: z.string().trim().nullable().optional(),
});

export const assetUpdateSchema = makeUpdateSchema(assetCreateSchema);
