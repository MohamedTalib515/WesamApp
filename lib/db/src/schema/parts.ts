import { pgTable, text, serial, integer, numeric, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { brandsTable } from "./brands";

export const partsTable = pgTable("parts", {
  id: serial("id").primaryKey(),
  nameAr: text("name_ar").notNull(),
  oemCode: text("oem_code").notNull(),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brandsTable.id),
  models: text("models").notNull(),
  years: text("years").notNull(),
  category: text("category"),
  warehouseLocation: text("warehouse_location"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("0"),
  isSimilar: boolean("is_similar").notNull().default(false),
});

export const insertPartSchema = createInsertSchema(partsTable).omit({ id: true });
export type InsertPart = z.infer<typeof insertPartSchema>;
export type Part = typeof partsTable.$inferSelect;
