import { Router } from "express";
import { db } from "@workspace/db";
import { branchesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateBranchBody, UpdateBranchBody } from "@workspace/api-zod";

const router = Router();

router.get("/branches", async (_req, res) => {
  try {
    const branches = await db.select().from(branchesTable);
    res.json(branches);
  } catch (_err) {
    res.status(500).json({ error: "Failed to fetch branches" });
  }
});

router.post("/branches", async (req, res): Promise<void> => {
  try {
    const parsed = CreateBranchBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [branch] = await db.insert(branchesTable).values(parsed.data).returning();
    res.status(201).json(branch);
  } catch (_err) {
    res.status(500).json({ error: "Failed to create branch" });
  }
});

router.patch("/branches/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    const parsed = UpdateBranchBody.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.message });
      return;
    }
    const [updated] = await db
      .update(branchesTable)
      .set(parsed.data)
      .where(eq(branchesTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Branch not found" });
      return;
    }
    res.json(updated);
  } catch (_err) {
    res.status(500).json({ error: "Failed to update branch" });
  }
});

router.delete("/branches/:id", async (req, res): Promise<void> => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) {
      res.status(400).json({ error: "Invalid id" });
      return;
    }
    await db.delete(branchesTable).where(eq(branchesTable.id, id));
    res.status(204).send();
  } catch (_err) {
    res.status(500).json({ error: "Failed to delete branch" });
  }
});

export default router;
