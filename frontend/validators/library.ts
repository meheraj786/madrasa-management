import { z } from "zod";
import { dateSchema } from "./common";

export const libraryCategories = [
  "কুরআন",
  "তাফসির",
  "হাদীস",
  "ফিকহ ও ফতওয়া",
  "আকাইদ",
  "ইসলামী ইতিহাস",
  "সীরাত ও জীবনী",
  "তাসাউফ ও তাযকিয়া",
  "মাওয়ায়েজ ও নসিহত",
  "দাওয়াত ও তুলনামূলক ধর্ম",
  "ইসলামী অর্থনীতি ও সমাজনীতি",
  "সাধারণ জ্ঞান ও গবেষণা",
  "ভাষা, সাহিত্য ও অভিধান",
] as const;

export const libraryBookCreateSchema = z.object({
  title: z.string().trim().min(1),
  author: z.string().trim().nullable().optional(),
  category: z.enum(libraryCategories),
  purchaseDate: dateSchema,
  activeCopies: z.coerce.number().int().nonnegative(),
  inactiveCopies: z.coerce.number().int().nonnegative(),
  comments: z.string().trim().nullable().optional(),
});

export const libraryBookUpdateSchema = libraryBookCreateSchema
  .partial()
  .refine((value) => Object.keys(value).length > 0);

export type LibraryBookCreate = z.output<typeof libraryBookCreateSchema>;
