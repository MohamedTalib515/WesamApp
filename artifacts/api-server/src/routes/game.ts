import { Router } from "express";
import { db } from "@workspace/db";
import { brandsTable, partsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/game/questions", async (req, res) => {
  try {
    const brandId = req.query.brandId ? Number(req.query.brandId) : null;

    let questionQuery = db
      .select({
        id: partsTable.id,
        nameAr: partsTable.nameAr,
        brandName: brandsTable.name,
        oemCode: partsTable.oemCode,
      })
      .from(partsTable)
      .innerJoin(brandsTable, eq(partsTable.brandId, brandsTable.id))
      .$dynamic();

    if (brandId) {
      questionQuery = questionQuery.where(eq(partsTable.brandId, brandId));
    }

    const questionParts = await questionQuery.orderBy(sql`random()`).limit(10);

    const allOemCodes = await db
      .select({ oemCode: partsTable.oemCode })
      .from(partsTable);

    const allOems = allOemCodes.map((r: { oemCode: string }) => r.oemCode);

    function pickDistractors(correct: string, count: number): string[] {
      const pool = allOems.filter((o: string) => o !== correct);
      const shuffled = pool.sort(() => Math.random() - 0.5);
      return shuffled.slice(0, count);
    }

    const questions = questionParts.map((p: { id: number; nameAr: string; brandName: string; oemCode: string }) => {
      const distractors = pickDistractors(p.oemCode, 3);
      const options = [p.oemCode, ...distractors].sort(() => Math.random() - 0.5);
      return {
        id: p.id,
        nameAr: p.nameAr,
        brandName: p.brandName,
        correctOem: p.oemCode,
        options,
      };
    });

    res.json(questions);
  } catch (_err) {
    res.status(500).json({ error: "Failed to fetch game questions" });
  }
});

export default router;
