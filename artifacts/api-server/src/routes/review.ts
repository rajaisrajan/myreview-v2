import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, businessesTable } from "@workspace/db";
import { GetReviewPageParams, GenerateReviewParams, GenerateReviewBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";
import { getCategoryContext } from "../config/reviewCategories";
import { pickReviewAngle } from "../config/reviewAngles";

const router: IRouter = Router();

function computeStatus(expiryDate: string, isDisabled: boolean) {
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

router.get("/review/:slug", async (req, res): Promise<void> => {
  const params = GetReviewPageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [business] = await db
    .select()
    .from(businessesTable)
    .where(eq(businessesTable.slug, params.data.slug));

  if (!business) {
    res.status(404).json({ error: "Review page not found" });
    return;
  }

  const status = computeStatus(business.expiryDate, business.isDisabled);

  res.json({
    id: business.id,
    name: business.name,
    slug: business.slug,
    logoUrl: business.logoUrl,
    category: business.category,
    location: business.location,
    googleReviewUrl: business.googleReviewUrl,
    isActive: business.isActive,
    isDisabled: business.isDisabled,
    expiryDate: business.expiryDate,
    status,
    languageEn: business.languageEn,
    languageHi: business.languageHi,
    languageGu: business.languageGu,
    services: business.services,
  });
});

router.post("/review/:slug/generate", async (req, res): Promise<void> => {
  const params = GenerateReviewParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = GenerateReviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [business] = await db
    .select()
    .from(businessesTable)
    .where(eq(businessesTable.slug, params.data.slug));

  if (!business) {
    res.status(404).json({ error: "Review page not found" });
    return;
  }

  const status = computeStatus(business.expiryDate, business.isDisabled);
  if (status === "expired" || status === "disabled") {
    res.status(403).json({ error: "This review page is no longer active" });
    return;
  }

  const { language, highlights, excludeAngle } = parsed.data;

  /* ── Pick review angle, avoiding the previous one ── */
  const reviewAngle = pickReviewAngle(excludeAngle ?? undefined);

  /* ── Category context from config ── */
  const categoryContext = getCategoryContext(business.category);

  /* ── Language instruction ── */
  const languageInstructions: Record<string, string> = {
    en: "Write in English.",
    hi: "Write in Hindi (Devanagari script).",
    gu: "Write in Gujarati script.",
  };

  /* ── Build prompt ── */
  const highlightsLine = highlights
    ? `Selected Highlights: ${highlights}`
    : "";

  const categoryContextLine = categoryContext
    ? `Category aspects to draw from naturally: ${categoryContext}`
    : "";

  const prompt = `You are a helpful assistant that writes authentic Google reviews for local businesses.

Business: "${business.name}"
Business Category: ${business.category}
Location: ${business.location || "local area"}
${categoryContextLine}

Review Angle: ${reviewAngle}
${highlightsLine}

Write a realistic Google review from the perspective of a satisfied customer visiting this ${business.category}.

Requirements:
- Sound like a real customer — not AI-generated
- Reflect the review angle: "${reviewAngle}"
- Use language and topics natural to a ${business.category} customer
- If highlights are provided, mention them naturally within the review
- ${languageInstructions[language] || "Write in English."}
- Do NOT mention AI, review generation, or any meta-commentary
- Do NOT use emojis
- Avoid promotional or overly formal language
- Avoid repetitive phrases
- Return ONLY the review text, nothing else`;

  try {
    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      req.log.error("NVIDIA_API_KEY not configured");
      res.status(500).json({ error: "AI service not configured" });
      return;
    }

    const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.85,
        max_tokens: 320,
        top_p: 0.95,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      req.log.error({ status: response.status, body: errText }, "NVIDIA API error");
      res.status(500).json({ error: "Failed to generate review" });
      return;
    }

    const data = await response.json() as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const reviewText = data.choices?.[0]?.message?.content?.trim();

    if (!reviewText) {
      res.status(500).json({ error: "Empty response from AI" });
      return;
    }

    res.json({
      review: reviewText,
      language,
      tone: "friendly",
      reviewAngle,
      category: business.category,
    });
  } catch (err) {
    req.log.error({ err }, "Review generation failed");
    res.status(500).json({ error: "Failed to generate review" });
  }
});

export default router;
