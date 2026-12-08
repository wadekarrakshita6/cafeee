import { useState } from "react";
import { AlertCircle, Check, Copy, Info, Loader2, RefreshCw } from "lucide-react";
import type { ContentSource, ProductItem } from "../types";

export function CopyButton({
  text,
  label = "Copy",
  className = "",
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
        copied
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900"
      } ${className}`}
    >
      {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}

export function ErrorBanner({
  message,
  onDismiss,
  onRetry,
  retrying = false,
  onUseDemoMode,
}: {
  message: string | null;
  onDismiss?: () => void;
  onRetry?: () => void;
  retrying?: boolean;
  onUseDemoMode?: () => void;
}) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
        <p className="leading-relaxed">{message}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {onRetry && (
          <button
            type="button"
            disabled={retrying}
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-800 hover:bg-red-100 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />
            <span>{retrying ? "Retrying..." : "Retry"}</span>
          </button>
        )}
        {onUseDemoMode && (
          <button
            type="button"
            onClick={onUseDemoMode}
            className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-700 whitespace-nowrap"
          >
            Use Demo Mode
          </button>
        )}
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="px-2 py-1 text-xs font-medium text-red-700 hover:text-red-900 whitespace-nowrap"
          >
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}

export function ContentSourceBanner({
  source,
  demoModeActive,
}: {
  source?: ContentSource;
  demoModeActive: boolean;
}) {
  if (!demoModeActive && source !== "demo" && source !== "fallback") {
    return null;
  }

  const label =
    source === "fallback"
      ? "Default Fallback Content: Live AI was unavailable, so default sample recommendations tailored to your profile are shown below."
      : "Demo Mode Output: Generated locally from sample templates without calling the Gemini API.";

  return (
    <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs leading-relaxed text-amber-900">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
      <p>{label}</p>
    </div>
  );
}

export function LoadingStateCard({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8">
      <div className="flex flex-col items-center justify-center text-center">
        <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
        <h3 className="mt-3 text-base font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 max-w-md text-sm text-slate-500">{subtitle}</p>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
        <div className="h-24 animate-pulse rounded-lg bg-slate-100" />
      </div>
    </div>
  );
}

export function ProductSelectorBar({
  products,
  selectedProductId,
  onSelect,
  onAddProductClick,
}: {
  products: ProductItem[];
  selectedProductId: string;
  onSelect: (id: string) => void;
  onAddProductClick: () => void;
}) {
  if (products.length === 0) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
        <p className="text-sm text-amber-900">
          Add at least one product or service so AI generators have pricing and product details.
        </p>
        <button
          type="button"
          onClick={onAddProductClick}
          className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-medium text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
        >
          Add Product
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="active-product-select" className="text-xs font-medium text-slate-600">
          Target Product
        </label>
        <select
          id="active-product-select"
          value={selectedProductId}
          onChange={(e) => onSelect(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-teal-600 focus:outline-none"
        >
          {products.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.currency || "$"}
              {Number(p.price || 0).toFixed(2)})
            </option>
          ))}
        </select>
      </div>
      <button
        type="button"
        onClick={onAddProductClick}
        className="text-xs font-medium text-teal-700 hover:text-teal-800 whitespace-nowrap shrink-0"
      >
        Manage Products
      </button>
    </div>
  );
}
