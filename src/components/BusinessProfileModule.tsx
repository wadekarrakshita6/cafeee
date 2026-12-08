import { useState } from "react";
import type { FormEvent } from "react";
import { CheckCircle2, RotateCcw, Save, Trash2 } from "lucide-react";
import type { BusinessProfile } from "../types";
import { BUSINESS_CATEGORIES, DEFAULT_BUSINESS } from "../data/defaults";
import { ErrorBanner } from "./SharedUI";

interface BusinessProfileModuleProps {
  business: BusinessProfile;
  onSave: (profile: BusinessProfile) => void;
}

export function BusinessProfileModule({ business, onSave }: BusinessProfileModuleProps) {
  const [form, setForm] = useState<BusinessProfile>(business);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) {
      setError("Please enter your business name.");
      return;
    }
    if (!form.category.trim()) {
      setError("Please select or enter a business category.");
      return;
    }
    const updated: BusinessProfile = {
      ...form,
      name: form.name.trim(),
      category: form.category.trim(),
      location: form.location.trim(),
      description: form.description.trim(),
      contact: form.contact.trim(),
      targetAudience: form.targetAudience.trim(),
      updatedAt: new Date().toISOString(),
    };
    onSave(updated);
    setForm(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  }

  function handleRestoreDemo() {
    const restored = { ...DEFAULT_BUSINESS, updatedAt: new Date().toISOString() };
    setForm(restored);
    onSave(restored);
    setError(null);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  }

  function handleClear() {
    const empty: BusinessProfile = {
      name: "",
      category: BUSINESS_CATEGORIES[0],
      location: "",
      description: "",
      contact: "",
      targetAudience: "",
      updatedAt: new Date().toISOString(),
    };
    setForm(empty);
    onSave(empty);
    setError(null);
    setSavedNotice(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Business Profile</h2>
          <p className="mt-1 text-sm text-slate-600">
            Save your business details locally so every AI generator writes in your voice and targets your neighborhood.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRestoreDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Load Sample Bakery</span>
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:border-red-200 whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>Business profile saved locally in your browser.</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 space-y-5 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="biz-name"
                className="block text-xs font-medium text-slate-700"
              >
                Business Name *
              </label>
              <input
                id="biz-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Cedar & Crumb Bakehouse"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="biz-category"
                className="block text-xs font-medium text-slate-700"
              >
                Business Category *
              </label>
              <select
                id="biz-category"
                value={
                  BUSINESS_CATEGORIES.includes(form.category)
                    ? form.category
                    : "Other Local Business"
                }
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="biz-location"
                className="block text-xs font-medium text-slate-700"
              >
                Location / Neighborhood
              </label>
              <input
                id="biz-location"
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g., Brookside, Portland, OR"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="biz-contact"
                className="block text-xs font-medium text-slate-700"
              >
                Contact Details
              </label>
              <input
                id="biz-contact"
                type="text"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder="Phone, email, website or social handle"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="biz-description"
              className="block text-xs font-medium text-slate-700"
            >
              Business Description
            </label>
            <textarea
              id="biz-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What makes your shop, cafe, or service special?"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="biz-audience"
              className="block text-xs font-medium text-slate-700"
            >
              Target Audience
            </label>
            <textarea
              id="biz-audience"
              rows={3}
              value={form.targetAudience}
              onChange={(e) => setForm({ ...form, targetAudience: e.target.value })}
              placeholder="Who are your ideal customers? (e.g., young families, remote workers, weekend foodies)"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end pt-2 border-t border-slate-100">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Save className="h-4 w-4" />
              <span>Save Business Profile</span>
            </button>
          </div>
        </form>

        {/* Live Context Preview */}
        <aside className="rounded-xl border border-slate-200 bg-slate-50/70 p-6 space-y-5">
          <div>
            <div className="text-xs font-medium text-teal-700">Saved Context Preview</div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">
              {form.name || "Untitled Business"}
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              {form.category || "No category"}
              {form.location ? ` · ${form.location}` : ""}
            </p>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-4 text-sm">
            <div>
              <div className="text-xs font-medium text-slate-500">Story & Positioning</div>
              <p className="mt-1 text-slate-700 leading-relaxed">
                {form.description || "Add a short description to personalize your marketing copy."}
              </p>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Target Audience</div>
              <p className="mt-1 text-slate-700 leading-relaxed">
                {form.targetAudience || "Specify who you want to attract."}
              </p>
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">Contact Line</div>
              <p className="mt-1 text-slate-700 break-words">
                {form.contact || "Not added yet"}
              </p>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-4 text-xs text-slate-500">
            Last saved:{" "}
            <span className="font-mono">
              {business.updatedAt && !Number.isNaN(Date.parse(business.updatedAt))
                ? new Date(business.updatedAt).toLocaleString()
                : "Not saved yet"}
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
