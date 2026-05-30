import { Router } from "express";
import { db } from "@workspace/db";
import { brandsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateBrandBody, UpdateBrandBody } from "@workspace/api-zod";

const router = Router();

router.get("/brands", async (_req, res) => {
  try {
    const brands = await db.select().from(brandsTable);
    res.json(brands);
  } catch (_err) {
    res.status(500).json({ error: "Failed to fetch brands" });
  }
});

router.post("/brands", async (req, res): Promise<void> => {
  try {
    const parsed = CreateBrandBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [brand] = await db.insert(brandsTable).values(parsed.data).returning();
    res.status(201).json(brand);
  } catch (_err) {
    res.status(500).json({ error: "Failed to create brand" });
  }
});

router.patch("/brands/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const parsed = UpdateBrandBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const updates = parsed.data;
    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: "No fields to update" });
      return;
    }
    const [updated] = await db
      .update(brandsTable)
      .set(updates)
      .where(eq(brandsTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Brand not found" });
      return;
    }
    res.json(updated);
  } catch (_err) {
    res.status(500).json({ error: "Failed to update brand" });
  }
});

router.delete("/brands/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    await db.delete(brandsTable).where(eq(brandsTable.id, id));
    res.status(204).send();
  } catch (_err) {
    res.status(500).json({ error: "Failed to delete brand" });
  }
});

export default router;
