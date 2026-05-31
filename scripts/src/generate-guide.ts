import PDFDocument from "pdfkit";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUT = path.resolve(__dirname, "../../guide-v1.pdf");

const doc = new PDFDocument({
  size: "A4",
  margins: { top: 60, bottom: 60, left: 60, right: 60 },
  info: { Title: "EzyReview — Developer Guide v1", Author: "EzyReview" },
});

const stream = fs.createWriteStream(OUT);
doc.pipe(stream);

// ─── Colours ───────────────────────────────────────────────────────────────
const C = {
  ink:      "#0f0a1e",
  primary:  "#4f46e5",
  purple:   "#7c3aed",
  accent:   "#a78bfa",
  muted:    "#6b7280",
  border:   "#e5e7eb",
  white:    "#ffffff",
  green:    "#22c55e",
  yellow:   "#eab308",
  red:      "#ef4444",
};

const W = doc.page.width - 120;   // usable width
const PAGE_H = doc.page.height;

function y() { return doc.y; }

// ─── Helpers ────────────────────────────────────────────────────────────────

function newPage() { doc.addPage(); }

function hLine(color = C.border, lw = 0.5) {
  doc.save().moveTo(60, y()).lineTo(60 + W, y()).lineWidth(lw).strokeColor(color).stroke().restore();
  doc.moveDown(0.4);
}

function heading1(text: string) {
  if (y() > PAGE_H - 120) newPage();
  doc.moveDown(0.6);
  doc.fontSize(24).font("Helvetica-Bold").fillColor(C.primary).text(text, 60, undefined, { width: W });
  doc.moveDown(0.25);
  hLine(C.primary, 1.5);
}

function heading2(text: string) {
  if (y() > PAGE_H - 100) newPage();
  doc.moveDown(0.5);
  doc.fontSize(14).font("Helvetica-Bold").fillColor(C.ink).text(text, 60, undefined, { width: W });
  doc.moveDown(0.15);
  hLine(C.border, 0.5);
}

function heading3(text: string) {
  doc.moveDown(0.4);
  doc.fontSize(11).font("Helvetica-Bold").fillColor(C.purple).text(text, 60, undefined, { width: W });
  doc.moveDown(0.1);
}

function body(text: string, indent = 0) {
  doc.fontSize(10).font("Helvetica").fillColor(C.ink).text(text, 60 + indent, undefined, { width: W - indent });
  doc.moveDown(0.3);
}

function muted(text: string, indent = 0) {
  doc.fontSize(9).font("Helvetica").fillColor(C.muted).text(text, 60 + indent, undefined, { width: W - indent });
  doc.moveDown(0.2);
}

function bullet(text: string, indent = 0) {
  doc.fontSize(10).font("Helvetica").fillColor(C.ink)
    .text("•  " + text, 60 + indent, undefined, { width: W - indent });
  doc.moveDown(0.2);
}

function codeLine(text: string) {
  const bh = 18;
  const by = y();
  doc.save().rect(60, by, W, bh).fill("#f3f4f6").restore();
  doc.fontSize(9).font("Courier").fillColor("#1e1b4b").text(text, 68, by + 4, { width: W - 16 });
  doc.y = by + bh + 4;
  doc.moveDown(0.1);
}

function codeBlock(lines: string[]) {
  const padding = 10;
  const lineH = 15;
  const bh = lines.length * lineH + padding * 2;
  const by = y();
  if (by + bh > PAGE_H - 80) newPage();
  doc.save().rect(60, doc.y, W, bh).fill("#1e1b4b").restore();
  let cy = doc.y + padding;
  for (const line of lines) {
    doc.fontSize(8.5).font("Courier").fillColor("#a5b4fc").text(line, 72, cy, { width: W - 24 });
    cy += lineH;
  }
  doc.y = doc.y + bh + 6;
  doc.moveDown(0.2);
}

function badge(text: string, color: string) {
  const pad = 6;
  const tw = doc.widthOfString(text, { fontSize: 9 }) + pad * 2;
  const bx = 60;
  const bh = 16;
  const by = y();
  doc.save().roundedRect(bx, by, tw, bh, 4).fill(color).restore();
  doc.fontSize(9).font("Helvetica-Bold").fillColor(C.white).text(text, bx + pad, by + 3, { width: tw });
  doc.moveDown(0.4);
}

function table(headers: string[], rows: string[][], colWidths?: number[]) {
  const cw = colWidths ?? headers.map(() => W / headers.length);
  const rowH = 22;
  const hh = 24;
  let tx = 60;
  const ty = y();

  // Header bg
  doc.save().rect(60, ty, W, hh).fill("#eef2ff").restore();
  let cx = tx;
  headers.forEach((h, i) => {
    doc.fontSize(8.5).font("Helvetica-Bold").fillColor(C.primary).text(h, cx + 6, ty + 7, { width: cw[i] - 8 });
    cx += cw[i];
  });
  doc.y = ty + hh;

  rows.forEach((row, ri) => {
    if (y() + rowH > PAGE_H - 60) newPage();
    const ry = y();
    if (ri % 2 === 0) {
      doc.save().rect(60, ry, W, rowH).fill("#f9fafb").restore();
    }
    let rcx = 60;
    row.forEach((cell, ci) => {
      doc.fontSize(8.5).font("Helvetica").fillColor(C.ink).text(cell, rcx + 6, ry + 6, { width: cw[ci] - 8 });
      rcx += cw[ci];
    });
    doc.y = ry + rowH;
  });
  // bottom border
  doc.save().moveTo(60, y()).lineTo(60 + W, y()).lineWidth(0.5).strokeColor(C.border).stroke().restore();
  doc.moveDown(0.5);
}

// ═══════════════════════════════════════════════════════════════════════════
// COVER PAGE
// ═══════════════════════════════════════════════════════════════════════════

// Background
doc.save().rect(0, 0, doc.page.width, doc.page.height).fill(C.ink).restore();

// Top gradient band
doc.save().rect(0, 0, doc.page.width, 6).fill(C.primary).restore();

// EzyReview logo text
doc.fontSize(42).font("Helvetica-Bold").fillColor(C.accent).text("EzyReview", 60, 120, { width: W });

// Subtitle
doc.fontSize(18).font("Helvetica").fillColor("#c4b5fd").text("Developer Guide  —  v1", 60, 175, { width: W });

doc.moveDown(0.3);
doc.save().moveTo(60, doc.y).lineTo(60 + W * 0.4, doc.y).lineWidth(2).strokeColor(C.purple).stroke().restore();
doc.moveDown(1.5);

// Description box
const descY = doc.y;
doc.save().roundedRect(60, descY, W, 90, 8).fill("rgba(79,70,229,0.18)").restore();
doc.fontSize(11).font("Helvetica").fillColor("#e0d9ff")
  .text("This document describes the technical architecture of EzyReview — an AI-powered Google Review Generator SaaS. It covers the full stack, how each layer connects, folder structure, and practical guidance for making changes.", 72, descY + 14, { width: W - 24 });
doc.y = descY + 104;

doc.moveDown(1);

// Meta info
const metaY = doc.y;
const col = W / 3;
[
  ["Generated", new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })],
  ["Stack", "React · Express · PostgreSQL"],
  ["AI Model", "meta/llama-3.1-8b-instruct"],
].forEach(([k, v], i) => {
  doc.fontSize(9).font("Helvetica").fillColor(C.muted).text(k, 60 + i * col, metaY, { width: col - 10 });
  doc.fontSize(11).font("Helvetica-Bold").fillColor(C.white).text(v, 60 + i * col, metaY + 14, { width: col - 10 });
});

// Page number footer
doc.fontSize(8).font("Helvetica").fillColor(C.muted).text("pythonrajan404@gmail.com", 60, PAGE_H - 50, { width: W, align: "right" });

// ═══════════════════════════════════════════════════════════════════════════
// TABLE OF CONTENTS
// ═══════════════════════════════════════════════════════════════════════════
newPage();
doc.fontSize(20).font("Helvetica-Bold").fillColor(C.primary).text("Table of Contents", 60, 60, { width: W });
doc.moveDown(0.3);
hLine(C.primary, 1.5);
doc.moveDown(0.5);

const toc = [
  ["1", "Tech Stack Overview"],
  ["2", "Architecture & Request Flow"],
  ["3", "Project Structure (Monorepo)"],
  ["4", "Database Layer"],
  ["5", "API Server (Backend)"],
  ["6", "Frontend (React + Vite)"],
  ["7", "AI Review Generation"],
  ["8", "Authentication"],
  ["9", "Environment Variables & Secrets"],
  ["10", "Common Edits & How-Tos"],
  ["11", "Deployment Guide"],
];
toc.forEach(([num, title]) => {
  doc.fontSize(11).font("Helvetica").fillColor(C.ink)
    .text(`  ${num}.  ${title}`, 60, undefined, { width: W });
  doc.moveDown(0.35);
});

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 1: TECH STACK
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("1. Tech Stack Overview");

body("EzyReview is built as a pnpm monorepo with three main workspace packages: the frontend web app (ezyreview), the backend API server (api-server), and shared libraries (db, api-spec, api-zod, api-client-react).");

doc.moveDown(0.2);

table(
  ["Layer", "Technology", "Version", "Purpose"],
  [
    ["Runtime",       "Node.js",             "24.x",   "Server + toolchain"],
    ["Language",      "TypeScript",          "5.9",    "Type-safety everywhere"],
    ["Frontend",      "React",               "19",     "UI framework"],
    ["Build Tool",    "Vite",                "6",      "Dev server + bundler"],
    ["Styling",       "Tailwind CSS",        "4",      "Utility-first CSS"],
    ["Animations",    "Framer Motion",       "11",     "Page & component animations"],
    ["State/Queries", "TanStack Query",      "5",      "Server state, caching, mutations"],
    ["Routing",       "Wouter",              "3",      "Lightweight client routing"],
    ["Forms",         "React Hook Form",     "7",      "Form state + validation"],
    ["Backend",       "Express",             "5",      "REST API server"],
    ["Database",      "PostgreSQL",          "16",     "Primary data store"],
    ["ORM",           "Drizzle ORM",         "0.40",   "Type-safe SQL + migrations"],
    ["Validation",    "Zod",                 "4",      "Schema validation on API edges"],
    ["API Spec",      "OpenAPI 3.1",         "-",      "Single source-of-truth contract"],
    ["Codegen",       "Orval",               "7",      "Generates React Query hooks from OpenAPI"],
    ["Logger",        "Pino",                "9",      "Structured JSON logging"],
    ["AI",            "NVIDIA NIM API",      "-",      "LLaMA 3.1 8B for review generation"],
    ["Proxy",         "Replit shared proxy", "-",      "Path-based routing between services"],
  ],
  [90, 130, 65, 185]
);

heading2("Key Design Principles");
bullet("Contract-first: OpenAPI spec drives both server validation and client hooks through codegen.");
bullet("No shared state between services — frontend calls API exclusively via /api prefix.");
bullet("Monorepo libraries (lib/*) are compiled and shared across artifacts.");
bullet("All secrets live in environment variables — never hardcoded.");

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 2: ARCHITECTURE
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("2. Architecture & Request Flow");

body("EzyReview uses a path-based proxy architecture. All traffic arrives at the shared Replit proxy (port 80) which routes requests to the correct service based on the URL path prefix.");

heading2("Service Routing");
table(
  ["Path Prefix", "Service", "Port", "Description"],
  [
    ["/api/*",  "API Server (Express)", "8080", "All backend endpoints"],
    ["/*",      "Frontend (Vite/React)", "5173", "React SPA — all other paths"],
  ],
  [110, 160, 70, 170]
);

heading2("Full Request Flow — Customer Review Page");
codeBlock([
  "  Customer scans QR code",
  "       ↓",
  "  Browser → proxy → Vite (/) → React Router → /r/:slug",
  "       ↓",
  "  ReviewPage component mounts",
  "  useGetReviewPage(slug) → TanStack Query",
  "       ↓",
  "  GET /api/r/:slug → Express router → DB lookup (businessesTable)",
  "  Returns: { name, logoUrl, status, languageEn/Hi/Gu, ... }",
  "       ↓",
  "  Component renders card. User selects tone + language.",
  "  POST /api/r/:slug/generate → { tone, language }",
  "       ↓",
  "  Express → NVIDIA NIM API (LLaMA 3.1 8B)",
  "  Returns: { review: '...' }",
  "       ↓",
  "  Review text shown. Customer copies + opens Google Review URL.",
]);

heading2("Full Request Flow — Admin Panel");
codeBlock([
  "  Admin → /admin → AdminPage component",
  "  Enters password → POST /api/admin/login",
  "       ↓",
  "  Token stored in React state (no localStorage — session only)",
  "  useListBusinesses() → GET /api/businesses",
  "  useGetBusinessStats() → GET /api/businesses/stats",
  "       ↓",
  "  Create/Edit/Delete → POST/PUT/DELETE /api/businesses/:id",
  "  Mutations invalidate React Query cache → UI auto-refreshes",
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 3: PROJECT STRUCTURE
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("3. Project Structure (Monorepo)");

codeBlock([
  "  workspace/",
  "  ├── artifacts/",
  "  │   ├── ezyreview/              ← React + Vite frontend",
  "  │   │   ├── src/",
  "  │   │   │   ├── App.tsx         ← Route definitions",
  "  │   │   │   ├── index.css       ← CSS variables, animations",
  "  │   │   │   └── pages/",
  "  │   │   │       ├── landing.tsx ← Public landing page",
  "  │   │   │       ├── review.tsx  ← Customer review page (/r/:slug)",
  "  │   │   │       └── admin.tsx   ← Admin dashboard (/admin)",
  "  │   │   └── vite.config.ts",
  "  │   └── api-server/             ← Express backend",
  "  │       └── src/",
  "  │           ├── app.ts          ← Express app setup (CORS, body parser)",
  "  │           ├── index.ts        ← Server entry point (PORT binding)",
  "  │           ├── routes/",
  "  │           │   ├── index.ts    ← Route aggregator",
  "  │           │   ├── businesses.ts ← CRUD + stats endpoints",
  "  │           │   ├── review.ts   ← Public review page + AI generation",
  "  │           │   └── admin.ts    ← Admin login",
  "  │           └── lib/logger.ts   ← Pino logger singleton",
  "  ├── lib/",
  "  │   ├── db/",
  "  │   │   ├── src/schema.ts       ← Drizzle table definitions (source of truth)",
  "  │   │   └── drizzle.config.ts   ← DB connection + migration config",
  "  │   ├── api-spec/",
  "  │   │   ├── openapi.yaml        ← OpenAPI 3.1 spec (source of truth for API)",
  "  │   │   └── orval.config.ts     ← Orval codegen config",
  "  │   ├── api-zod/                ← Generated: Zod schemas from OpenAPI",
  "  │   └── api-client-react/       ← Generated: React Query hooks + types",
  "  └── pnpm-workspace.yaml         ← Workspace config, catalog pins",
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 4: DATABASE
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("4. Database Layer");

body("PostgreSQL is the primary data store, accessed via Drizzle ORM. The schema is defined in lib/db/src/schema.ts — this is the single source of truth for all table structures.");

heading2("businessesTable — All Columns");
table(
  ["Column", "Type", "Description"],
  [
    ["id",              "serial (PK)",      "Auto-incrementing primary key"],
    ["name",            "text (NOT NULL)",  "Business display name"],
    ["slug",            "text (UNIQUE)",    "URL identifier — used in /r/:slug"],
    ["logoUrl",         "text (nullable)",  "Logo URL or base64 data URI"],
    ["category",        "text",             "Business category (Restaurant, Salon, etc.)"],
    ["location",        "text (nullable)",  "City/state display text"],
    ["googleReviewUrl", "text (nullable)",  "Full Google Maps review URL"],
    ["type",            "enum",             "'demo' or 'paid'"],
    ["planLabel",       "enum",             "'annual', 'quarterly', or 'custom'"],
    ["startDate",       "text (date)",      "Plan start date (YYYY-MM-DD)"],
    ["expiryDate",      "text (date)",      "Plan expiry date (YYYY-MM-DD)"],
    ["notes",           "text (nullable)",  "Internal admin notes"],
    ["isActive",        "boolean",          "Whether page is active (default: true)"],
    ["isDisabled",      "boolean",          "Admin can toggle off (default: false)"],
    ["languageEn",      "boolean",          "English reviews enabled"],
    ["languageHi",      "boolean",          "Hindi reviews enabled"],
    ["languageGu",      "boolean",          "Gujarati reviews enabled"],
    ["services",        "text (nullable)",  "Comma-separated services list"],
    ["createdAt",       "timestamp",        "Auto-set on creation"],
  ],
  [110, 120, 230]
);

heading2("Running Migrations");
bullet("Schema change → edit lib/db/src/schema.ts");
bullet("Apply to dev DB: pnpm --filter @workspace/db run push (uses drizzle-kit push)");
bullet("Apply to prod DB: run the push command against DATABASE_URL pointing to prod");
body("Never manually ALTER TABLE — always go through Drizzle schema + push workflow.", 12);

heading2("Computed Fields (not in DB)");
body("daysLeft and status are computed in the API server on every request inside enrichBusiness():");
codeBlock([
  "  function computeStatus(expiryDate, isDisabled, isActive) {",
  "    if (isDisabled) return 'disabled';",
  "    const diffDays = Math.ceil((expiry - today) / 86400000);",
  "    if (diffDays < 0) return 'expired';",
  "    if (diffDays <= 2) return 'expiring';  // ← threshold for warning",
  "    return 'active';",
  "  }",
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 5: API SERVER
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("5. API Server (Backend)");

body("The backend is an Express 5 server at artifacts/api-server. It serves all routes under /api prefix.");

heading2("All Endpoints");
table(
  ["Method", "Path", "Auth", "Description"],
  [
    ["GET",    "/api/healthz",                  "No",  "Health check"],
    ["GET",    "/api/businesses",               "Yes", "List all businesses (with filters)"],
    ["POST",   "/api/businesses",               "Yes", "Create a new business page"],
    ["GET",    "/api/businesses/stats",         "Yes", "Count by status/type"],
    ["GET",    "/api/businesses/:id",           "Yes", "Get single business by ID"],
    ["PUT",    "/api/businesses/:id",           "Yes", "Update business details"],
    ["DELETE", "/api/businesses/:id",           "Yes", "Delete business"],
    ["POST",   "/api/businesses/:id/toggle",    "Yes", "Enable/disable business"],
    ["POST",   "/api/businesses/:id/extend",    "Yes", "Update expiry date"],
    ["GET",    "/api/r/:slug",                  "No",  "Public review page data"],
    ["POST",   "/api/r/:slug/generate",         "No",  "Generate AI review (LLaMA)"],
    ["POST",   "/api/admin/login",              "No",  "Validate admin password"],
  ],
  [60, 175, 40, 185]
);

heading2("Authentication Model");
body("Admin endpoints check the Authorization header: Bearer <token> where token = SESSION_SECRET env var. The /admin/login route validates the submitted token against SESSION_SECRET and returns success/failure. The frontend stores the token in React state (never localStorage) for session-only auth.");

heading2("Request Size");
body("express.json({ limit: '10mb' }) — raised to allow base64-encoded logo uploads. Default Express limit is 100kb which caused errors when attaching logo images.");

heading2("Error Handling");
body("All route handlers return JSON errors: { error: 'message' } with appropriate HTTP status codes (400 for validation, 401 for auth, 404 for not found, 500 for server errors).");

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 6: FRONTEND
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("6. Frontend (React + Vite)");

heading2("Routing (App.tsx)");
table(
  ["Route", "Component", "Access", "Description"],
  [
    ["/",          "LandingPage",   "Public",  "Marketing landing page"],
    ["/r/:slug",   "ReviewPage",    "Public",  "Customer review generation page"],
    ["/admin",     "AdminPage",     "Admin",   "Business management dashboard"],
  ],
  [90, 120, 60, 190]
);

heading2("Landing Page (landing.tsx)");
bullet("5 sections: Hero, How It Works, Features, Pricing, FAQ");
bullet("FAQ accordion — single item open at a time (shared openFaq state)");
bullet("Demo button + nav link both open /r/blue-table in new tab");
bullet("Footer modals: Terms, Privacy, Refund Policy, Contact");
bullet("Glassmorphism dark design with fixed animated background blobs");

heading2("Review Page (review.tsx)");
bullet("Auto-generates a 'friendly / English' review on first load");
bullet("Tone selector: Short | Friendly | Detailed — any click triggers a new generation");
bullet("Language selector: EN | HI | GU — respects business.languageEn/Hi/Gu flags");
bullet("Textarea is editable — customer can modify before copying");
bullet("'Copy & Post to Google' — copies text, opens googleReviewUrl in new tab");
bullet("Dynamic browser favicon + tab title from business logo and name");
bullet("Animated glassmorphism background: 3 floating blobs + grid overlay");

heading2("Admin Page (admin.tsx)");
bullet("Password required on every page load — no localStorage persistence");
bullet("Stats bar: Total / Active / Expiring / Expired / Disabled / Demo / Paid");
bullet("Full table with inline status badges (colour-coded), days left, logo thumbnail");
bullet("Three-dot actions menu: Open | Edit | Extend Expiry | Toggle Active | Delete");
bullet("Three-dot dropdown uses React Portal with AnimatePresence INSIDE the portal");
bullet("QR modal after creating: high-quality 512px PNG download via canvas.toDataURL");
bullet("Logo upload: reads file as base64, stores as data: URI, max 2MB");

heading2("Data Fetching Pattern");
codeBlock([
  "  // Generated hooks (api-client-react) — DO NOT edit manually",
  "  const { data } = useListBusinesses(filters, { query: { enabled: !!token } });",
  "  ",
  "  // Mutations auto-invalidate related queries",
  "  const mutation = useCreateBusiness();",
  "  mutation.mutate({ data: { ... } }, {",
  "    onSuccess: () => queryClient.invalidateQueries({",
  "      queryKey: getListBusinessesQueryKey()",
  "    }),",
  "  });",
]);

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 7: AI REVIEW GENERATION
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("7. AI Review Generation");

body("The review generation calls NVIDIA's NIM API — a hosted inference platform offering OpenAI-compatible endpoints for open-source models.");

heading2("API Details");
table(
  ["Parameter", "Value"],
  [
    ["Endpoint",    "https://integrate.api.nvidia.com/v1/chat/completions"],
    ["Model",       "meta/llama-3.1-8b-instruct"],
    ["Auth",        "Bearer NVIDIA_API_KEY (env var)"],
    ["Max Tokens",  "250"],
    ["Temperature", "0.8"],
    ["Format",      "OpenAI-compatible JSON"],
  ],
  [150, 310]
);

heading2("Prompt Construction");
body("The system prompt is dynamically built from business data:");
codeBlock([
  "  You are helping a customer write a genuine Google review for:",
  "  Business: {name}",
  "  Category: {category}",
  "  Location: {location}",
  "  Services: {services}",
  "  ",
  "  Write a {tone} review in {language}.",
  "  Tone definitions:",
  "    short    → 1-2 sentences, punchy",
  "    friendly → 3-4 sentences, warm and personal",
  "    detailed → 5-6 sentences, comprehensive",
  "  ",
  "  Important: Write ONLY the review text. No quotes, no intro phrases.",
  "             Make it sound like a real customer wrote it.",
]);

heading2("Changing the Model");
body("To switch AI models, edit artifacts/api-server/src/routes/review.ts:");
codeLine("  model: 'meta/llama-3.1-8b-instruct'  // ← change to any NVIDIA NIM model");
body("Other compatible models on NVIDIA NIM: mistralai/mixtral-8x7b-instruct, google/gemma-2-27b-it, etc.");

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 8: AUTHENTICATION
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("8. Authentication");

body("EzyReview uses simple token-based authentication for the admin panel. There is no user accounts system — a single shared secret protects all admin routes.");

heading2("Flow");
codeBlock([
  "  1. Admin visits /admin",
  "  2. Enters password in login form",
  "  3. POST /api/admin/login { token: '<entered password>' }",
  "  4. Server checks: token === process.env.SESSION_SECRET",
  "  5. Returns 200 (success) or 401 (wrong password)",
  "  6. On success, React stores token in component state (useState)",
  "     → Token is NEVER saved to localStorage or cookies",
  "     → Refreshing the page requires re-entering the password",
  "  7. Subsequent admin API calls include: Authorization: Bearer <token>",
  "  8. Server middleware validates token on each admin route",
]);

heading2("Changing the Admin Password");
body("The admin password equals the SESSION_SECRET environment variable. To change it:");
bullet("Go to Replit > Secrets (left sidebar)");
bullet("Find SESSION_SECRET and update the value");
bullet("Restart the API Server workflow");
body("No code changes required.", 12);

heading2("Security Notes");
bullet("The admin panel has no rate limiting on login — consider adding if publicly deployed.");
bullet("All /api/businesses/* routes require the Authorization header with the correct token.");
bullet("The public routes (/api/r/:slug and /api/r/:slug/generate) have no auth — by design.");

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 9: ENV VARS
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("9. Environment Variables & Secrets");

body("All secrets are stored in Replit's environment secrets (not .env files). The following variables are required:");

table(
  ["Variable", "Used By", "Description"],
  [
    ["DATABASE_URL",   "api-server, db/push", "PostgreSQL connection string (Replit-managed DB)"],
    ["SESSION_SECRET", "api-server",          "Admin panel password. Also used as token for Bearer auth."],
    ["NVIDIA_API_KEY", "api-server",          "API key for NVIDIA NIM (LLaMA inference). Get from build.nvidia.com"],
    ["PORT",           "api-server, vite",    "Injected by Replit per-workflow. Do not set manually."],
  ],
  [120, 100, 240]
);

heading2("Adding a New Secret");
bullet("Replit sidebar → Secrets → + New Secret");
bullet("After adding, restart the relevant workflow (API Server or web)");
bullet("Access in code: process.env.VARIABLE_NAME — never import from files");

heading2("Missing Variables");
body("The API server throws on startup if PORT is not set. DATABASE_URL missing will cause DB queries to fail at runtime. NVIDIA_API_KEY missing will cause 401 errors on /generate routes.");

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 10: COMMON EDITS
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("10. Common Edits & How-Tos");

heading2("Add a New Business Category");
bullet("Open lib/api-spec/openapi.yaml, update BusinessInput.category description (optional)");
bullet("Open artifacts/ezyreview/src/pages/admin.tsx, add to CATEGORIES array");
bullet("No DB migration needed — category is a plain text column");

heading2("Add a New Language (e.g. Marathi)");
bullet("Add column languageMr boolean to DB schema (lib/db/src/schema.ts)");
bullet("Run: pnpm --filter @workspace/db run push");
bullet("Add to OpenAPI spec (Business, BusinessInput, BusinessUpdate schemas)");
bullet("Run: pnpm --filter @workspace/api-spec run codegen");
bullet("Update review.ts prompt to handle language: 'mr'");
bullet("Update admin.tsx BusinessForm to show Marathi toggle");
bullet("Update review.tsx language selector to show MR button");

heading2("Change the 'Expiring Soon' Threshold");
body("In artifacts/api-server/src/routes/businesses.ts, computeStatus():");
codeLine("  if (diffDays <= 2) return 'expiring';  // ← change 2 to desired days");

heading2("Change Review Word Count / Instructions");
body("In artifacts/api-server/src/routes/review.ts, update the systemPrompt string. Adjust max_tokens for longer reviews (current: 250 tokens ≈ 185 words).");

heading2("Add a New API Endpoint");
bullet("Add the path to lib/api-spec/openapi.yaml (OpenAPI format)");
bullet("Run codegen: pnpm --filter @workspace/api-spec run codegen");
bullet("Implement the handler in artifacts/api-server/src/routes/<file>.ts");
bullet("Register the route in artifacts/api-server/src/routes/index.ts");
bullet("Use the generated hook in the frontend");

heading2("Update Admin Password");
body("Change SESSION_SECRET in Replit Secrets → restart API Server workflow.");

heading2("Extend a Business Plan Quickly");
body("In Admin panel → three-dot menu → Extend Expiry → pick new date → Save. Or directly via SQL: UPDATE businesses SET expiry_date = 'YYYY-MM-DD' WHERE slug = 'your-slug';");

heading2("Change Demo Slug");
body("The landing page 'Demo' button links to /r/blue-table. To change it:");
codeLine("  // landing.tsx, line ~1");
codeLine("  const DEMO_SLUG = 'blue-table';  // ← change here");

// ═══════════════════════════════════════════════════════════════════════════
// SECTION 11: DEPLOYMENT
// ═══════════════════════════════════════════════════════════════════════════
newPage();
heading1("11. Deployment Guide");

heading2("Deploying to Production (Replit Deployments)");
body("Replit handles hosting, TLS, and health checks. To deploy:");
bullet("Verify all workflows are running and no TypeScript errors: pnpm run typecheck");
bullet("In Replit UI: click 'Deploy' or 'Publish' button");
bullet("Production domain assigned automatically (*.replit.app) or use custom domain");
bullet("Production has its own isolated DATABASE_URL — run db push against it separately");

heading2("Production vs Development DB");
body("Development DB: managed via Replit Database integration (DATABASE_URL auto-injected in dev).");
body("Production DB: separate instance with its own DATABASE_URL set in deployment secrets.");
body("To sync schema changes to production: pnpm --filter @workspace/db run push with DATABASE_URL pointing to prod connection string.");

heading2("Environment Variables in Production");
body("Set all required secrets in Replit deployment secrets panel before going live:");
codeBlock([
  "  Required for production:",
  "  DATABASE_URL    ← production database connection string",
  "  SESSION_SECRET  ← admin password",
  "  NVIDIA_API_KEY  ← NVIDIA NIM API key",
]);

heading2("Checking Production Logs");
body("Use Replit's deployment logs panel to debug production issues. Common checks:");
bullet("API server crashes → check DATABASE_URL and PORT in deployment env");
bullet("401 on AI generation → NVIDIA_API_KEY expired or missing");
bullet("Admin login fails → SESSION_SECRET not set in deployment secrets");

// ─── Page numbers ───────────────────────────────────────────────────────────
const totalPages = (doc as unknown as { _pageBuffer: unknown[] })._pageBuffer?.length || 0;
const range = doc.bufferedPageRange();
for (let i = 0; i <= range.count - 1; i++) {
  doc.switchToPage(range.start + i);
  doc.fontSize(8).font("Helvetica").fillColor(C.muted)
    .text(`${i + 1}`, 60, PAGE_H - 36, { width: W, align: "right" });
}

doc.end();

stream.on("finish", () => {
  console.log(`✓ Guide PDF written to: ${OUT}`);
});
stream.on("error", (err) => {
  console.error("PDF write error:", err);
  process.exit(1);
});
