import { Router } from "express";
import { db } from "@workspace/db";
import { brandsTable, partsTable } from "@workspace/db";
import { eq, ilike, and, sql, type SQL } from "drizzle-orm";
import { CreatePartBody, UpdatePartBody } from "@workspace/api-zod";
import multer from "multer";
import * as XLSX from "xlsx";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get("/parts", async (req, res) => {
  try {
    const { search, brandId, model, year, category } = req.query as Record<string, string>;
    const conditions: SQL[] = [];

    if (search) {
      conditions.push(
        sql`(${ilike(partsTable.nameAr, `%${search}%`)} OR ${ilike(partsTable.oemCode, `%${search}%`)})`
      );
    }
    if (brandId) {
      const bid = parseInt(brandId, 10);
      if (!isNaN(bid)) conditions.push(eq(partsTable.brandId, bid));
    }
    if (model) {
      conditions.push(ilike(partsTable.models, `%${model}%`));
    }
    if (year) {
      conditions.push(ilike(partsTable.years, `%${year}%`));
    }
    if (category) {
      conditions.push(eq(partsTable.category, category));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const rows = await db
      .select({
        id: partsTable.id,
        nameAr: partsTable.nameAr,
        oemCode: partsTable.oemCode,
        brandId: partsTable.brandId,
        brandName: brandsTable.name,
        models: partsTable.models,
        years: partsTable.years,
        category: partsTable.category,
        warehouseLocation: partsTable.warehouseLocation,
        price: partsTable.price,
        isSimilar: partsTable.isSimilar,
      })
      .from(partsTable)
      .innerJoin(brandsTable, eq(partsTable.brandId, brandsTable.id))
      .where(whereClause);

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch parts" });
  }
});

router.post("/parts/import", upload.single("file"), async (req, res): Promise<void> => {
  try {
    const brandId = parseInt((req.body as Record<string, string>).brandId, 10);
    if (isNaN(brandId)) {
      res.status(400).json({ error: "brandId is required" });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: "Excel file is required" });
      return;
    }
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet, { defval: "" });

    let imported = 0;
    let failed = 0;
    const errors: string[] = [];

    for (const row of rows) {
      try {
        const nameAr = String(row["nameAr"] || row["اسم القطعة"] || "").trim();
        const oemCode = String(row["oemCode"] || row["رقم القطعة"] || "").trim();
        const models = String(row["models"] || row["الموديل"] || "").trim();
        const years = String(row["years"] || row["السنة"] || "").trim();
        const category = String(row["category"] || row["الفئة"] || "").trim() || null;
        const warehouseLocation = String(row["warehouseLocation"] || row["الموقع"] || "").trim() || null;
        const priceRaw = row["price"] || row["السعر"] || "0";
        const price = String(parseFloat(String(priceRaw)) || 0);
        const isSimilarRaw = String(row["isSimilar"] || row["مشابه"] || "").trim().toLowerCase();
        const isSimilar = isSimilarRaw === "true" || isSimilarRaw === "1" || isSimilarRaw === "نعم";

        if (!nameAr || !oemCode || !models || !years) {
          failed++;
          errors.push(`Missing required fields for row: ${oemCode || "unknown"}`);
          continue;
        }

        await db
          .insert(partsTable)
          .values({
            nameAr,
            oemCode,
            brandId,
            models,
            years,
            category,
            warehouseLocation,
            price: String(price),
            isSimilar,
          })
          .onConflictDoNothing();
        imported++;
      } catch {
        failed++;
      }
    }

    res.json({ imported, failed, errors: errors.slice(0, 10) });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to import parts" });
  }
});

router.post("/parts", async (req, res): Promise<void> => {
  try {
    const parsed = CreatePartBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const partInput: {
      nameAr: string;
      oemCode: string;
      brandId: number;
      models: string;
      years: string;
      category?: string;
      warehouseLocation?: string;
      price: string;
      isSimilar: boolean;
    } = {
      nameAr: parsed.data.nameAr,
      oemCode: parsed.data.oemCode,
      brandId: parsed.data.brandId,
      models: parsed.data.models,
      years: parsed.data.years,
      category: parsed.data.category,
      warehouseLocation: parsed.data.warehouseLocation,
      price: String(parsed.data.price ?? 0),
      isSimilar: parsed.data.isSimilar ?? false,
    };

    const [row] = await db
      .insert(partsTable)
      .values(partInput)
      .returning();

    const brand = await db.select().from(brandsTable).where(eq(brandsTable.id, row.brandId)).limit(1);
    const brandName = brand[0]?.name ?? "";
    res.status(201).json({ ...row, brandName });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create part" });
  }
});

router.patch("/parts/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const parsed = UpdatePartBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const updates: {
      nameAr?: string;
      oemCode?: string;
      brandId?: number;
      models?: string;
      years?: string;
      category?: string;
      warehouseLocation?: string;
      price?: string;
      isSimilar?: boolean;
    } = {
      nameAr: parsed.data.nameAr,
      oemCode: parsed.data.oemCode,
      brandId: parsed.data.brandId,
      models: parsed.data.models,
      years: parsed.data.years,
      category: parsed.data.category,
      warehouseLocation: parsed.data.warehouseLocation,
      price: parsed.data.price !== undefined ? String(parsed.data.price) : undefined,
      isSimilar: parsed.data.isSimilar,
    };
    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: "No fields to update" });
      return;
    }
    const [updated] = await db
      .update(partsTable)
      .set(updates)
      .where(eq(partsTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Part not found" });
      return;
    }
    const brand = await db.select().from(brandsTable).where(eq(brandsTable.id, updated.brandId)).limit(1);
    const brandName = brand[0]?.name ?? "";
    res.json({ ...updated, brandName });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update part" });
  }
});

router.delete("/parts/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    await db.delete(partsTable).where(eq(partsTable.id, id));
    res.status(204).send();
  } catch (_err) {
    res.status(500).json({ error: "Failed to delete part" });
  }
});

export default router;
