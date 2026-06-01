import { useState, useRef } from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListBusinesses, useCreateBusiness, useUpdateBusiness, useDeleteBusiness,
  useToggleBusinessStatus, useExtendBusiness, useGetBusinessStats, useAdminLogin,
  getListBusinessesQueryKey, getGetBusinessStatsQueryKey,
} from "@workspace/api-client-react";
import type { Business } from "@workspace/api-client-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2, LogOut, Plus, ExternalLink, MoreHorizontal, Edit, Calendar, Power, Trash2,
  Filter, Copy, QrCode, X, Shield, Eye, EyeOff, Upload, ImageIcon, Download,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { QRCodeCanvas } from "qrcode.react";

const REVIEW_BASE = `${window.location.origin}/r`;

const businessFormSchema = z.object({
  name: z.string().min(1, "Business name required"),
  slug: z.string().min(1, "Slug required").regex(/^[a-z0-9-]+$/, "Lowercase, numbers, hyphens only"),
  logoUrl: z.string().optional(),
  category: z.string().min(1, "Category required"),
  location: z.string().optional(),
  googleReviewUrl: z.string().url("Invalid URL").or(z.literal("")).optional(),
  type: z.enum(["demo", "paid"]),
  planLabel: z.enum(["annual", "quarterly", "custom"]),
  startDate: z.string().min(1, "Start date required"),
  expiryDate: z.string().min(1, "Expiry date required"),
  notes: z.string().optional(),
  languageEn: z.boolean(),
  languageHi: z.boolean(),
  languageGu: z.boolean(),
  services: z.string().optional(),
});

type BusinessFormValues = z.infer<typeof businessFormSchema>;

const CATEGORIES = ["Restaurant", "Salon", "Retail", "Cafe", "Medical", "Hotel", "Gym", "Beauty", "Bakery", "Other"];

const STATUS_CFG: Record<string, { label: string; dot: string; bg: string }> = {
  active:   { label: "Active",   dot: "bg-green-400",  bg: "bg-green-500/10 text-green-400" },
  expiring: { label: "Expiring", dot: "bg-yellow-400", bg: "bg-yellow-500/10 text-yellow-400" },
  expired:  { label: "Expired",  dot: "bg-red-400",    bg: "bg-red-500/10 text-red-400" },
  disabled: { label: "Disabled", dot: "bg-gray-500",   bg: "bg-gray-500/10 text-gray-400" },
};

/* ─────────────── Shared Business Form ─────────────── */
function BusinessForm({ form, onSubmit, isLoading, submitLabel }: {
  form: ReturnType<typeof useForm<BusinessFormValues>>;
  onSubmit: (v: BusinessFormValues) => void;
  isLoading: boolean;
  submitLabel: string;
}) {
  const [logoPreview, setLogoPreview] = useState(form.getValues("logoUrl") || "");

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2MB"); return; }
    const reader = new FileReader();
    reader.onloadend = () => {
      const b64 = reader.result as string;
      form.setValue("logoUrl", b64, { shouldValidate: true });
      setLogoPreview(b64);
    };
    reader.readAsDataURL(file);
  };

  const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-4">
      <div className="grid grid-cols-2 gap-4">

        <div className="col-span-2">
          <label className="form-label">Business Name *</label>
          <input {...form.register("name")}
            onChange={(e) => {
              form.register("name").onChange(e);
              if (!form.getValues("slug")) form.setValue("slug", slugify(e.target.value));
            }}
            placeholder="e.g. The Blue Table Restaurant" className="admin-input w-full" />
          {form.formState.errors.name && <p className="err-msg">{form.formState.errors.name.message}</p>}
        </div>

        <div>
          <label className="form-label">Slug * <span className="normal-case font-normal text-muted-foreground">/r/slug</span></label>
          <input {...form.register("slug")} placeholder="blue-table" className="admin-input w-full" />
          {form.formState.errors.slug && <p className="err-msg">{form.formState.errors.slug.message}</p>}
        </div>

        <div>
          <label className="form-label">Category *</label>
          <select {...form.register("category")} className="admin-input w-full">
            <option value="">Select...</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          {form.formState.errors.category && <p className="err-msg">{form.formState.errors.category.message}</p>}
        </div>

        <div className="col-span-2">
          <label className="form-label">Logo</label>
          <div className="flex gap-2 items-start">
            {logoPreview ? (
              <div className="relative shrink-0">
                <img src={logoPreview} alt="Logo" className="w-12 h-12 rounded-xl object-cover border border-border" />
                <button type="button" onClick={() => { form.setValue("logoUrl", ""); setLogoPreview(""); }}
                  className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-destructive rounded-full flex items-center justify-center">
                  <X className="w-2.5 h-2.5 text-white" />
                </button>
              </div>
            ) : (
              <div className="w-12 h-12 rounded-xl bg-muted/60 border border-border flex items-center justify-center shrink-0">
                <ImageIcon className="w-5 h-5 text-muted-foreground" />
              </div>
            )}
            <div className="flex-1 space-y-1.5">
              <input {...form.register("logoUrl")}
                onChange={(e) => { form.register("logoUrl").onChange(e); setLogoPreview(e.target.value); }}
                placeholder="Paste URL or upload below..."
                className="admin-input w-full text-sm" />
              <label className="flex items-center gap-1.5 w-fit cursor-pointer admin-input text-xs text-muted-foreground hover:text-foreground hover:border-primary/50 transition-colors py-1.5">
                <Upload className="w-3 h-3" /> Upload from device
                <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
              </label>
            </div>
          </div>
        </div>

        <div className="col-span-2">
          <label className="form-label">Location</label>
          <input {...form.register("location")} placeholder="e.g. Rajkot, Gujarat" className="admin-input w-full" />
        </div>

        <div className="col-span-2">
          <label className="form-label">Google Review URL</label>
          <input {...form.register("googleReviewUrl")} placeholder="https://g.page/r/..." className="admin-input w-full" />
        </div>

        <div>
          <label className="form-label">Type</label>
          <select {...form.register("type")} className="admin-input w-full">
            <option value="demo">Demo</option>
            <option value="paid">Paid</option>
          </select>
        </div>
        <div>
          <label className="form-label">Plan</label>
          <select {...form.register("planLabel")} className="admin-input w-full">
            <option value="custom">Custom</option>
            <option value="quarterly">Quarterly</option>
            <option value="annual">Annual</option>
          </select>
        </div>

        <div>
          <label className="form-label">Start Date *</label>
          <input type="date" {...form.register("startDate")} className="admin-input w-full" />
        </div>
        <div>
          <label className="form-label">Expiry Date *</label>
          <input type="date" {...form.register("expiryDate")} className="admin-input w-full" />
        </div>

        <div className="col-span-2">
          <label className="form-label">Keywords / Highlights <span className="normal-case font-normal text-muted-foreground">(comma-separated — shown as selectable chips on review page)</span></label>
          <input {...form.register("services")} placeholder="e.g. Great coffee, Cozy atmosphere, Free WiFi, Fast service" className="admin-input w-full" />
        </div>

        <div className="col-span-2">
          <label className="form-label">Languages</label>
          <div className="flex gap-2">
            {(["En", "Hi", "Gu"] as const).map(lang => {
              const key = `language${lang}` as "languageEn" | "languageHi" | "languageGu";
              const val = form.watch(key);
              return (
                <button key={lang} type="button"
                  onClick={() => lang !== "En" && form.setValue(key, !val)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold border transition-all ${val ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground"} ${lang === "En" ? "opacity-70 cursor-default" : "cursor-pointer"}`}>
                  {lang === "En" ? "English" : lang === "Hi" ? "Hindi" : "Gujarati"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="col-span-2">
          <label className="form-label">Internal Notes</label>
          <textarea {...form.register("notes")} rows={2} placeholder="Notes for your reference..."
            className="admin-input w-full resize-none" />
        </div>
      </div>

      <button type="submit" disabled={isLoading}
        className="w-full bg-primary text-primary-foreground py-3 rounded-xl font-bold shadow-lg shadow-primary/25 hover:bg-primary/90 disabled:opacity-50 transition-all">
        {isLoading ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}

/* ─────────────── Login Screen ─────────────── */
function LoginScreen({ onLogin }: { onLogin: (t: string) => void }) {
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const loginMutation = useAdminLogin();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    loginMutation.mutate({ data: { token: pw } }, {
      onSuccess: () => { onLogin(pw); toast.success("Welcome back!"); },
      onError: () => { toast.error("Incorrect password."); setLoading(false); },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "linear-gradient(135deg, #0a0118 0%, #0d0520 50%, #0a0118 100%)" }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm rounded-2xl p-8 border border-white/10 shadow-2xl"
        style={{ background: "rgba(255,255,255,0.06)", backdropFilter: "blur(24px)" }}>
        <div className="w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-5">
          <Shield className="w-7 h-7 text-indigo-400" />
        </div>
        <p className="text-indigo-300/70 text-xs text-center mb-1 font-medium tracking-wide">Welcome back,</p>
        <h1 className="text-2xl font-black text-center text-white mb-1">Rajan Kareliya</h1>
        <p className="text-white/30 text-sm text-center mb-7">EzyReview Admin Panel</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input type={show ? "text" : "password"} value={pw}
              onChange={e => setPw(e.target.value)} placeholder="Admin password" autoComplete="current-password"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-12 text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all" />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70">
              {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button type="submit" disabled={!pw || loading}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

/* ─────────────── Stat Card ─────────────── */
function Stat({ label, value, color = "text-foreground" }: { label: string; value: number; color?: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <p className="text-xs text-muted-foreground font-medium mb-1">{label}</p>
      <p className={`text-2xl font-black ${color}`}>{value}</p>
    </div>
  );
}

/* ─────────────── Success QR Modal ─────────────── */
const QR_DISPLAY_SIZE = 220;
const QR_DOWNLOAD_SIZE = 1200;
const QR_LOGO_RATIO = 0.20;

function SuccessModal({ business, onClose }: { business: Business; onClose: () => void }) {
  const url = `${REVIEW_BASE}/${business.slug}`;
  const hiddenDarkRef = useRef<HTMLDivElement>(null);
  const hiddenWhiteRef = useRef<HTMLDivElement>(null);

  const logoSrc = business.logoUrl || "/favicon.svg";
  const logoSize = (size: number) => Math.round(size * QR_LOGO_RATIO);
  const imgSettings = (size: number) => ({
    src: logoSrc,
    height: logoSize(size),
    width: logoSize(size),
    excavate: true,
  });

  const downloadQR = (variant: "dark" | "white") => {
    const ref = variant === "dark" ? hiddenDarkRef : hiddenWhiteRef;
    if (!ref.current) return;
    const srcCanvas = ref.current.querySelector("canvas");
    if (!srcCanvas) { toast.error("QR not ready"); return; }
    const a = document.createElement("a");
    a.download = `${business.slug}-qr-${variant}.png`;
    a.href = srcCanvas.toDataURL("image/png");
    a.click();
    toast.success(`${variant === "dark" ? "Dark" : "White"} QR downloaded!`);
  };

  const hiddenStyle: React.CSSProperties = { position: "absolute", left: -9999, top: -9999, pointerEvents: "none" };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-card border border-border rounded-2xl p-6 shadow-2xl text-center">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
              <QrCode className="w-4 h-4 text-green-500" />
            </div>
            <span className="font-bold text-sm">Page Created!</span>
          </div>
          {/* Two download variants */}
          <div className="flex gap-1.5">
            <button onClick={() => downloadQR("dark")} title="Dark QR — black dots, transparent bg (for light paper)"
              className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/70 border border-primary/30 hover:border-primary/60 px-2.5 py-1.5 rounded-lg transition-colors">
              <Download className="w-3 h-3" /> Dark
            </button>
            <button onClick={() => downloadQR("white")} title="White QR — white dots, transparent bg (for dark/black paper)"
              className="flex items-center gap-1 text-xs font-semibold text-white/60 hover:text-white border border-white/20 hover:border-white/50 px-2.5 py-1.5 rounded-lg transition-colors">
              <Download className="w-3 h-3" /> White
            </button>
          </div>
        </div>

        <p className="text-muted-foreground text-sm mb-4">{business.name} is live</p>

        {/* Display QR — white dots on transparent, business logo centred */}
        <div className="flex justify-center mb-4 rounded-xl overflow-hidden">
          <QRCodeCanvas
            value={url}
            size={QR_DISPLAY_SIZE}
            level="H"
            bgColor="transparent"
            fgColor="#ffffff"
            imageSettings={imgSettings(QR_DISPLAY_SIZE)}
          />
        </div>

        {/* Hidden 1200px — dark dots, transparent bg (for light paper) */}
        <div ref={hiddenDarkRef} style={hiddenStyle}>
          <QRCodeCanvas value={url} size={QR_DOWNLOAD_SIZE} level="H"
            bgColor="transparent" fgColor="#1e1b4b"
            imageSettings={imgSettings(QR_DOWNLOAD_SIZE)} />
        </div>

        {/* Hidden 1200px — white dots, transparent bg (for black/dark paper) */}
        <div ref={hiddenWhiteRef} style={hiddenStyle}>
          <QRCodeCanvas value={url} size={QR_DOWNLOAD_SIZE} level="H"
            bgColor="transparent" fgColor="#ffffff"
            imageSettings={imgSettings(QR_DOWNLOAD_SIZE)} />
        </div>

        <div className="bg-muted/60 rounded-xl px-4 py-3 flex items-center gap-2 mb-4 text-left overflow-hidden">
          <span className="truncate flex-1 text-sm font-mono text-primary">{url}</span>
          <button onClick={() => { navigator.clipboard.writeText(url); toast.success("Copied!"); }}
            className="shrink-0 text-muted-foreground hover:text-primary"><Copy className="w-4 h-4" /></button>
        </div>
        <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
          <div className="bg-muted/40 rounded-lg p-3">
            <p className="text-muted-foreground text-xs mb-1">Days Left</p>
            <p className="font-bold text-lg">{business.daysLeft ?? "—"}</p>
          </div>
          <div className="bg-muted/40 rounded-lg p-3">
            <p className="text-muted-foreground text-xs mb-1">Expires</p>
            <p className="font-bold text-sm">{business.expiryDate}</p>
          </div>
        </div>
        <button onClick={onClose} className="w-full border border-border py-2.5 rounded-xl font-semibold text-sm hover:border-primary/50 transition-colors">Close</button>
      </motion.div>
    </div>
  );
}

/* ─────────────── Create Modal ─────────────── */
function CreateModal({ onClose, onCreated }: { onClose: () => void; onCreated: (b: Business) => void }) {
  const createMutation = useCreateBusiness();
  const queryClient = useQueryClient();
  const today = new Date().toISOString().split("T")[0];
  const in30 = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];

  const form = useForm<BusinessFormValues>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: { name: "", slug: "", logoUrl: "", category: "", location: "", googleReviewUrl: "", type: "demo", planLabel: "custom", startDate: today, expiryDate: in30, notes: "", languageEn: true, languageHi: false, languageGu: false, services: "" },
  });

  const onSubmit = (v: BusinessFormValues) => {
    createMutation.mutate(
      { data: { ...v, logoUrl: v.logoUrl || null, location: v.location || null, googleReviewUrl: v.googleReviewUrl || null, notes: v.notes || null, services: v.services || null } },
      {
        onSuccess: (b) => {
          queryClient.invalidateQueries({ queryKey: getListBusinessesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetBusinessStatsQueryKey() });
          onCreated(b);
        },
        onError: (err: unknown) => toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to create"),
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div initial={{ opacity: 0, scale: 0.97, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl my-8">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border">
          <h2 className="text-lg font-bold">Create Review Page</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-muted-foreground hover:text-foreground" /></button>
        </div>
        <BusinessForm form={form} onSubmit={onSubmit} isLoading={createMutation.isPending} submitLabel="Create Review Page" />
      </motion.div>
    </div>
  );
}

/* ─────────────── Edit Modal ─────────────── */
function EditModal({ business, onClose, onUpdated }: { business: Business; onClose: () => void; onUpdated: () => void }) {
  const updateMutation = useUpdateBusiness();
  const queryClient = useQueryClient();

  const form = useForm<BusinessFormValues>({
    resolver: zodResolver(businessFormSchema),
    defaultValues: {
      name: business.name, slug: business.slug, logoUrl: business.logoUrl || "",
      category: business.category, location: business.location || "",
      googleReviewUrl: business.googleReviewUrl || "",
      type: (business.type as "demo" | "paid") || "demo",
      planLabel: (business.planLabel as "annual" | "quarterly" | "custom") || "custom",
      startDate: business.startDate, expiryDate: business.expiryDate,
      notes: business.notes || "", languageEn: business.languageEn ?? true,
      languageHi: business.languageHi ?? false, languageGu: business.languageGu ?? false,
      services: business.services || "",
    },
  });

  const onSubmit = (v: BusinessFormValues) => {
    updateMutation.mutate(
      { id: business.id, data: { ...v, logoUrl: v.logoUrl || null, location: v.location || null, googleReviewUrl: v.googleReviewUrl || null, notes: v.notes || null, services: v.services || null } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBusinessesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetBusinessStatsQueryKey() });
          toast.success("Updated!");
          onUpdated();
          onClose();
        },
        onError: (err: unknown) => toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to update"),
      }
    );
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-start justify-center p-4 overflow-y-auto">
      <motion.div initial={{ opacity: 0, scale: 0.97, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-lg bg-card border border-border rounded-2xl shadow-2xl my-8">
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-border">
          <h2 className="text-lg font-bold">Edit — {business.name}</h2>
          <button onClick={onClose}><X className="w-5 h-5 text-muted-foreground hover:text-foreground" /></button>
        </div>
        <BusinessForm form={form} onSubmit={onSubmit} isLoading={updateMutation.isPending} submitLabel="Save Changes" />
      </motion.div>
    </div>
  );
}

/* ─────────────── Actions Menu (portal + AnimatePresence INSIDE portal) ─────────────── */
function ActionsMenu({ business, onRefresh, onEdit }: {
  business: Business;
  onRefresh: () => void;
  onEdit: (b: Business) => void;
}) {
  const [open, setOpen] = useState(false);
  const [showExtend, setShowExtend] = useState(false);
  const [newExpiry, setNewExpiry] = useState(business.expiryDate);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const queryClient = useQueryClient();

  const toggleMutation = useToggleBusinessStatus();
  const extendMutation = useExtendBusiness();
  const deleteMutation = useDeleteBusiness();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListBusinessesQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetBusinessStatsQueryKey() });
    onRefresh();
  };

  const openMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setPos({ top: r.bottom + 6, right: window.innerWidth - r.right });
    }
    setOpen(v => !v);
    setShowExtend(false);
    setNewExpiry(business.expiryDate);
  };

  // Render portal with AnimatePresence INSIDE it so exit animations work
  const portal = createPortal(
    <AnimatePresence>
      {open && (
        <>
          <div className="fixed inset-0 z-[998]" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            onClick={e => e.stopPropagation()}
            style={{ position: "fixed", top: pos.top, right: pos.right, zIndex: 999 }}
            className="w-48 bg-card border border-border rounded-xl shadow-2xl overflow-hidden"
          >
            <a href={`/r/${business.slug}`} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-4 py-3 text-sm hover:bg-muted transition-colors">
              <ExternalLink className="w-4 h-4 text-muted-foreground" /> Open Live Page
            </a>
            <button onClick={() => { setOpen(false); onEdit(business); }}
              className="flex items-center gap-2.5 px-4 py-3 text-sm hover:bg-muted transition-colors w-full text-left border-t border-border">
              <Edit className="w-4 h-4 text-muted-foreground" /> Edit Details
            </button>
            {!showExtend ? (
              <button onClick={() => setShowExtend(true)}
                className="flex items-center gap-2.5 px-4 py-3 text-sm hover:bg-muted transition-colors w-full text-left border-t border-border">
                <Calendar className="w-4 h-4 text-muted-foreground" /> Extend Expiry
              </button>
            ) : (
              <div className="px-4 py-3 border-t border-border space-y-2">
                <input type="date" value={newExpiry} onChange={e => setNewExpiry(e.target.value)}
                  className="admin-input w-full text-xs" />
                <button onClick={() => extendMutation.mutate({ id: business.id, data: { expiryDate: newExpiry } }, {
                  onSuccess: () => { toast.success("Expiry updated"); invalidate(); setOpen(false); },
                  onError: () => toast.error("Failed"),
                })} className="w-full bg-primary text-primary-foreground py-1.5 rounded-lg text-xs font-bold">
                  Save
                </button>
              </div>
            )}
            <button onClick={() => toggleMutation.mutate({ id: business.id, data: { isDisabled: !business.isDisabled } }, {
              onSuccess: () => { toast.success(business.isDisabled ? "Activated" : "Deactivated"); invalidate(); setOpen(false); },
              onError: () => toast.error("Failed"),
            })} className="flex items-center gap-2.5 px-4 py-3 text-sm hover:bg-muted transition-colors w-full text-left border-t border-border">
              <Power className="w-4 h-4 text-muted-foreground" /> {business.isDisabled ? "Activate" : "Deactivate"}
            </button>
            <button onClick={() => {
              if (!confirm(`Delete "${business.name}"? This cannot be undone.`)) return;
              deleteMutation.mutate({ id: business.id }, {
                onSuccess: () => { toast.success("Deleted"); invalidate(); setOpen(false); },
                onError: () => toast.error("Failed to delete"),
              });
            }} className="flex items-center gap-2.5 px-4 py-3 text-sm hover:bg-muted text-destructive transition-colors w-full text-left border-t border-border">
              <Trash2 className="w-4 h-4" /> Delete
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );

  return (
    <>
      <button ref={btnRef} onClick={openMenu}
        className="p-1.5 rounded-lg hover:bg-muted transition-colors">
        <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
      </button>
      {portal}
    </>
  );
}

/* ─────────────── Main Admin Page ─────────────── */
export default function AdminPage() {
  // Never read from localStorage — always start with empty token (requires password on every refresh)
  const [token, setToken] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [createdBusiness, setCreatedBusiness] = useState<Business | null>(null);
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [sortBy, setSortBy] = useState("");
  const queryClient = useQueryClient();

  const { data: stats } = useGetBusinessStats({
    query: { enabled: !!token, queryKey: getGetBusinessStatsQueryKey() }
  });
  const { data: businesses, refetch } = useListBusinesses(
    { category: filterCategory || undefined, type: filterType || undefined, status: filterStatus || undefined, sortBy: sortBy || undefined },
    { query: { enabled: !!token, queryKey: getListBusinessesQueryKey({ category: filterCategory || undefined, type: filterType || undefined, status: filterStatus || undefined, sortBy: sortBy || undefined }) } }
  );

  if (!token) return <LoginScreen onLogin={setToken} />;

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="sticky top-0 z-30 bg-card/90 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-primary" />
            <span className="font-black text-lg">EzyReview</span>
            <span className="text-muted-foreground/60 text-sm">/admin</span>
          </div>
          <button onClick={() => setToken("")}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        {stats && (
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-3">
            <Stat label="Total" value={stats.total} />
            <Stat label="Active" value={stats.active} color="text-green-600" />
            <Stat label="Expiring" value={stats.expiring} color="text-yellow-500" />
            <Stat label="Expired" value={stats.expired} color="text-red-500" />
            <Stat label="Disabled" value={stats.disabled} color="text-gray-400" />
            <Stat label="Demo" value={stats.demo} color="text-blue-500" />
            <Stat label="Paid" value={stats.paid} color="text-purple-500" />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all">
            <Plus className="w-4 h-4" /> New Business
          </button>
          <div className="flex items-center gap-2 ml-auto flex-wrap">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="admin-input text-sm">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={filterType} onChange={e => setFilterType(e.target.value)} className="admin-input text-sm">
              <option value="">All Types</option>
              <option value="demo">Demo</option>
              <option value="paid">Paid</option>
            </select>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="admin-input text-sm">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="expiring">Expiring</option>
              <option value="expired">Expired</option>
              <option value="disabled">Disabled</option>
            </select>
            <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="admin-input text-sm">
              <option value="">Newest First</option>
              <option value="daysLeft">By Days Left</option>
            </select>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[900px]">
              <thead className="border-b border-border bg-muted/30">
                <tr>
                  <th className="th">Sr</th>
                  <th className="th">Status</th>
                  <th className="th">Days</th>
                  <th className="th text-left">Business Name</th>
                  <th className="th">Category</th>
                  <th className="th">Type</th>
                  <th className="th">Plan</th>
                  <th className="th">Start</th>
                  <th className="th">Expiry</th>
                  <th className="th">Link</th>
                  <th className="th">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {!businesses || businesses.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="px-4 py-14 text-center text-muted-foreground text-sm">
                      No businesses yet. Click "New Business" to create your first review page.
                    </td>
                  </tr>
                ) : businesses.map((b, i) => {
                  const sc = STATUS_CFG[b.status ?? "active"] ?? STATUS_CFG.active;
                  const dl = b.daysLeft ?? 0;
                  return (
                    <tr key={b.id} className="hover:bg-muted/20 transition-colors">
                      <td className="td text-center text-muted-foreground text-xs">{i + 1}</td>
                      <td className="td text-center">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${sc.bg}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                          {sc.label}
                        </span>
                      </td>
                      <td className="td text-center">
                        <span className={`font-bold text-base ${dl <= 0 ? "text-red-500" : dl <= 2 ? "text-yellow-500" : "text-foreground"}`}>{dl}</span>
                      </td>
                      <td className="td min-w-[160px]">
                        <div className="flex items-center gap-2.5">
                          {b.logoUrl ? (
                            <img src={b.logoUrl} alt="" className="w-7 h-7 rounded-lg object-cover shrink-0 border border-border" />
                          ) : (
                            <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-xs font-black text-primary">
                              {b.name.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-sm">{b.name}</p>
                            <p className="text-xs text-muted-foreground">/r/{b.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="td text-muted-foreground text-center text-xs">{b.category}</td>
                      <td className="td text-center">
                        <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${b.type === "paid" ? "bg-purple-500/15 text-purple-500" : "bg-blue-500/15 text-blue-500"}`}>
                          {b.type}
                        </span>
                      </td>
                      <td className="td text-muted-foreground text-center text-xs capitalize">{b.planLabel}</td>
                      <td className="td text-muted-foreground text-center text-xs whitespace-nowrap">{b.startDate}</td>
                      <td className="td text-muted-foreground text-center text-xs whitespace-nowrap">{b.expiryDate}</td>
                      <td className="td text-center">
                        <a href={`/r/${b.slug}`} target="_blank" rel="noopener noreferrer"
                          className="text-primary hover:text-primary/70 transition-colors inline-flex">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </td>
                      <td className="td text-center">
                        <ActionsMenu business={b} onRefresh={() => refetch()} onEdit={setEditingBusiness} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showCreate && <CreateModal onClose={() => setShowCreate(false)} onCreated={b => { setShowCreate(false); setCreatedBusiness(b); }} />}
        {createdBusiness && <SuccessModal business={createdBusiness} onClose={() => setCreatedBusiness(null)} />}
        {editingBusiness && <EditModal business={editingBusiness} onClose={() => setEditingBusiness(null)} onUpdated={() => refetch()} />}
      </AnimatePresence>
    </div>
  );
}
