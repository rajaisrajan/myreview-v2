import { Router, type IRouter } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, businessesTable } from "@workspace/db";
import {
  ListBusinessesQueryParams,
  CreateBusinessBody,
  GetBusinessParams,
  UpdateBusinessParams,
  UpdateBusinessBody,
  DeleteBusinessParams,
  ToggleBusinessStatusParams,
  ToggleBusinessStatusBody,
  ExtendBusinessParams,
  ExtendBusinessBody,
} from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

function computeStatus(expiryDate: string, isDisabled: boolean, isActive: boolean) {
  if (isDisabled) return "disabled";
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffMs = expiry.getTime() - today.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return "expired";
  if (diffDays <= 2) return "expiring";
  return "active";
}

function computeDaysLeft(expiryDate: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const expiry = new Date(expiryDate);
  expiry.setHours(0, 0, 0, 0);
  const diffMs = expiry.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

function enrichBusiness(b: typeof businessesTable.$inferSelect) {
  const daysLeft = computeDaysLeft(b.expiryDate);
  const status = computeStatus(b.expiryDate, b.isDisabled, b.isActive);
  return {
    ...b,
    daysLeft,
    status,
    startDate: b.startDate,
    expiryDate: b.expiryDate,
    createdAt: b.createdAt.toISOString(),
  };
}

router.get("/businesses", async (req, res): Promise<void> => {
  const parsed = ListBusinessesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, type, status, sortBy } = parsed.data;

  let businesses = await db.select().from(businessesTable);

  let enriched = businesses.map(enrichBusiness);

  if (category) enriched = enriched.filter((b) => b.category === category);
  if (type) enriched = enriched.filter((b) => b.type === type);
  if (status) enriched = enriched.filter((b) => b.status === status);

  if (sortBy === "daysLeft") {
    enriched.sort((a, b) => a.daysLeft - b.daysLeft);
  } else {
    enriched.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json(enriched);
});

router.post("/businesses", async (req, res): Promise<void> => {
  const parsed = CreateBusinessBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await db
    .select({ id: businessesTable.id })
    .from(businessesTable)
    .where(eq(businessesTable.slug, parsed.data.slug));

  if (existing.length > 0) {
    res.status(400).json({ error: "Slug already exists. Please choose a different slug." });
    return;
  }

  const [business] = await db
    .insert(businessesTable)
    .values({
      ...parsed.data,
      languageEn: parsed.data.languageEn ?? true,
      languageHi: parsed.data.languageHi ?? false,
      languageGu: parsed.data.languageGu ?? false,
    })
    .returning();

  res.status(201).json(enrichBusiness(business));
});

router.get("/businesses/stats", async (_req, res): Promise<void> => {
  const businesses = await db.select().from(businessesTable);
  const enriched = businesses.map(enrichBusiness);

  const stats = {
    total: enriched.length,
    active: enriched.filter((b) => b.status === "active").length,
    expiring: enriched.filter((b) => b.status === "expiring").length,
    expired: enriched.filter((b) => b.status === "expired").length,
    disabled: enriched.filter((b) => b.status === "disabled").length,
    demo: enriched.filter((b) => b.type === "demo").length,
    paid: enriched.filter((b) => b.type === "paid").length,
  };

  res.json(stats);
});

router.get("/businesses/:id", async (req, res): Promise<void> => {
  const params = GetBusinessParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [business] = await db
    .select()
    .from(businessesTable)
    .where(eq(businessesTable.id, params.data.id));

  if (!business) {
    res.status(404).json({ error: "Business not found" });
    return;
  }

  res.json(enrichBusiness(business));
});

router.patch("/businesses/:id", async (req, res): Promise<void> => {
  const params = UpdateBusinessParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBusinessBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [business] = await db
    .update(businessesTable)
    .set(parsed.data)
    .where(eq(businessesTable.id, params.data.id))
    .returning();

  if (!business) {
    res.status(404).json({ error: "Business not found" });
    return;
  }

  res.json(enrichBusiness(business));
});

router.delete("/businesses/:id", async (req, res): Promise<void> => {
  const params = DeleteBusinessParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [business] = await db
    .delete(businessesTable)
    .where(eq(businessesTable.id, params.data.id))
    .returning();

  if (!business) {
    res.status(404).json({ error: "Business not found" });
    return;
  }

  res.sendStatus(204);
});

router.patch("/businesses/:id/toggle-status", async (req, res): Promise<void> => {
  const params = ToggleBusinessStatusParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = ToggleBusinessStatusBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [business] = await db
    .update(businessesTable)
    .set({ isDisabled: parsed.data.isDisabled })
    .where(eq(businessesTable.id, params.data.id))
    .returning();

  if (!business) {
    res.status(404).json({ error: "Business not found" });
    return;
  }

  res.json(enrichBusiness(business));
});

router.patch("/businesses/:id/extend", async (req, res): Promise<void> => {
  const params = ExtendBusinessParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = ExtendBusinessBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [business] = await db
    .update(businessesTable)
    .set({ expiryDate: parsed.data.expiryDate })
    .where(eq(businessesTable.id, params.data.id))
    .returning();

  if (!business) {
    res.status(404).json({ error: "Business not found" });
    return;
  }

  res.json(enrichBusiness(business));
});

export default router;
