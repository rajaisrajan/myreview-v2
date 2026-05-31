import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, businessesTable } from "@workspace/db";
import { GetReviewPageParams, GenerateReviewParams, GenerateReviewBody } from "@workspace/api-zod";
import { logger } from "../lib/logger";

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

  const { tone, language, highlights } = parsed.data;

  const toneDescriptions: Record<string, string> = {
    short: "a short and concise 1-2 sentence",
    friendly: "a warm, friendly 2-3 sentence",
    detailed: "a detailed and descriptive 4-5 sentence",
  };

  const languageInstructions: Record<string, string> = {
    en: "Write in English.",
    hi: "Write in Hindi (Devanagari script).",
    gu: "Write in Gujarati script.",
  };

  const servicesList = business.services
    ? `The business offers: ${business.services}.`
    : "";

  const highlightsList = highlights
    ? `The customer wants to highlight: ${highlights}.`
    : "";

  const prompt = `You are a helpful assistant that writes authentic Google reviews for local businesses.

Write ${toneDescriptions[tone] || "a friendly"} Google review for "${business.name}", a ${business.category} located in ${business.location || "the local area"}.
${servicesList}
${highlightsList}

Requirements:
- Write as if you are a happy customer who just visited
- Sound natural and authentic, NOT like AI-generated content
- Do NOT mention AI, review generation, or any meta-commentary
- Do NOT use emojis
- ${languageInstructions[language] || "Write in English."}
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
        temperature: 0.8,
        max_tokens: 300,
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

    res.json({ review: reviewText, language, tone });
  } catch (err) {
    req.log.error({ err }, "Review generation failed");
    res.status(500).json({ error: "Failed to generate review" });
  }
});

export default router;
