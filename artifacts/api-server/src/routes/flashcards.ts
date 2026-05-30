import { Router } from "express";
import { db } from "@workspace/db";
import { brandsTable, partsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/flashcards", async (req, res) => {
  try {
    const brandId = req.query.brandId ? Number(req.query.brandId) : null;

    let query = db
      .select({
        id: partsTable.id,
        nameAr: partsTable.nameAr,
        brandName: brandsTable.name,
        oemCode: partsTable.oemCode,
        models: partsTable.models,
        years: partsTable.years,
      })
      .from(partsTable)
      .innerJoin(brandsTable, eq(partsTable.brandId, brandsTable.id))
      .$dynamic();

    if (brandId) {
      query = query.where(eq(partsTable.brandId, brandId));
    }

    const rows = await query.orderBy(sql`random()`).limit(30);
    res.json(rows);
  } catch (_err) {
    res.status(500).json({ error: "Failed to fetch flashcards" });
  }
});

export default router;
