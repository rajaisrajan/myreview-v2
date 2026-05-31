import { Router, type IRouter } from "express";
import { AdminLoginBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "pythonrajan404@gmail.com";
const ADMIN_SECRET = process.env.ADMIN_SECRET || process.env.SESSION_SECRET || "ezyreview-admin";

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  if (parsed.data.token !== ADMIN_SECRET) {
    res.status(401).json({ error: "Invalid password" });
    return;
  }

  res.json({ success: true, email: ADMIN_EMAIL });
});

router.get("/admin/verify", async (req, res): Promise<void> => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace("Bearer ", "");

  if (!token || token !== ADMIN_SECRET) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  res.json({ valid: true, email: ADMIN_EMAIL });
});

export default router;
