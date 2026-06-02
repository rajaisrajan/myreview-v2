/**
 * reviewCategories.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Central configuration for business categories.
 *
 * HOW TO ADD A NEW CATEGORY:
 *   1. Add an entry to `categoryContextMap` below.
 *   2. The key must match what is stored in the `category` column of the
 *      businesses table (case-sensitive).
 *   3. The value is a short, comma-separated list of aspects the AI will be
 *      aware of when writing the review.  Keep it concise — 4-8 items.
 *
 * The context string is injected into the AI prompt so the model can write
 * category-appropriate language without any hardcoded branching logic.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const categoryContextMap: Record<string, string> = {
  Cafe:       "coffee quality, hot drinks, cold beverages, pastries, light bites, ambience, seating comfort, music, wifi",
  Restaurant: "food quality, taste, portion size, service speed, staff friendliness, atmosphere, presentation, cleanliness",
  Hotel:      "room comfort, cleanliness, location, check-in experience, hospitality, amenities, breakfast, value",
  Gym:        "equipment variety, equipment condition, cleanliness, trainer availability, staff helpfulness, locker rooms",
  Salon:      "haircut precision, styling skill, staff friendliness, hygiene, wait time, value for price",
  Retail:     "product variety, product quality, staff helpfulness, store layout, pricing, checkout experience",
  Medical:    "doctor expertise, staff care, wait time, cleanliness, appointment process, empathy",
  Beauty:     "treatment quality, staff skill, hygiene, relaxing atmosphere, product quality, value",
  Bakery:     "freshness, taste, bread and pastry variety, aroma, packaging, staff warmth",
  Other:      "",
};

/**
 * Returns the category context hint for the given category name.
 * Falls back to an empty string for unknown categories so the prompt
 * still works correctly without breaking.
 */
export function getCategoryContext(category: string): string {
  return categoryContextMap[category] ?? "";
}
