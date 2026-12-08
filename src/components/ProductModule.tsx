import { useState } from "react";
import type { FormEvent } from "react";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { ProductItem } from "../types";
import { ErrorBanner } from "./SharedUI";

interface ProductModuleProps {
  products: ProductItem[];
  selectedProductId: string;
  onSelectProduct: (id: string) => void;
  onSaveProducts: (items: ProductItem[]) => void;
}

const CURRENCIES = ["$", "€", "£", "₹", "CA$", "A$"];

export function ProductModule({
  products,
  selectedProductId,
  onSelectProduct,
  onSaveProducts,
}: ProductModuleProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("$");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  function resetForm() {
    setEditingId(null);
    setName("");
    setPrice("");
    setCurrency("$");
    setCategory("");
    setDescription("");
    setError(null);
  }

  function startEdit(item: ProductItem) {
    setEditingId(item.id);
    setName(item.name);
    setPrice(String(item.price));
    setCurrency(item.currency || "$");
    setCategory(item.category);
    setDescription(item.description);
    setError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedPrice = Number(price);
    if (!name.trim()) {
      setError("Please enter a product or service name.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Please enter a valid price (0 or greater).");
      return;
    }
    if (!description.trim()) {
      setError("Please enter a short product description for AI generation.");
      return;
    }

    if (editingId) {
      const updated = products.map((p) =>
        p.id === editingId
          ? {
              ...p,
              name: name.trim(),
              price: parsedPrice,
              currency,
              category: category.trim() || "General",
              description: description.trim(),
            }
          : p
      );
      onSaveProducts(updated);
      resetForm();
    } else {
      const newProduct: ProductItem = {
        id: `prod-${Date.now()}`,
        name: name.trim(),
        price: parsedPrice,
        currency,
        category: category.trim() || "Featured Offering",
        description: description.trim(),
        createdAt: new Date().toISOString(),
      };
      const updated = [newProduct, ...products];
      onSaveProducts(updated);
      onSelectProduct(newProduct.id);
      resetForm();
    }
  }

  function handleDelete(id: string) {
    const updated = products.filter((p) => p.id !== id);
    onSaveProducts(updated);
    if (selectedProductId === id && updated.length > 0) {
      onSelectProduct(updated[0].id);
    }
    if (editingId === id) {
      resetForm();
    }
  }

  const filtered = products.filter((p) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Product Information</h2>
        <p className="mt-1 text-sm text-slate-600">
          Add your products, menu items, or service packages. Select any item below to power your AI marketing generators.
        </p>
      </div>

      <ErrorBanner message={error} onDismiss={() => setError(null)} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Product Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 space-y-4 rounded-xl border border-slate-200 bg-white p-6 self-start"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-slate-900">
              {editingId ? "Edit Product" : "Add New Product"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <div>
            <label htmlFor="prod-name" className="block text-xs font-medium text-slate-700">
              Product Name *
            </label>
            <input
              id="prod-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Weekend Artisan Pastry Box"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="prod-currency"
                className="block text-xs font-medium text-slate-700"
              >
                Currency
              </label>
              <select
                id="prod-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-2">
              <label htmlFor="prod-price" className="block text-xs font-medium text-slate-700">
                Price *
              </label>
              <input
                id="prod-price"
                type="number"
                step="0.01"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="28.00"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none tabular-nums"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prod-category"
              className="block text-xs font-medium text-slate-700"
            >
              Product Category
            </label>
            <input
              id="prod-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="e.g., Gift Box, Beverages, Facial Treatment"
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="prod-desc" className="block text-xs font-medium text-slate-700">
              Product Description *
            </label>
            <textarea
              id="prod-desc"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe ingredients, key benefits, portion size, or what makes customers love it..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{editingId ? "Update Product" : "Save Product"}</span>
          </button>
        </form>

        {/* Product List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              Saved Products ({products.length})
            </h3>
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
              <p className="text-sm text-slate-600">
                {products.length === 0
                  ? "No products saved yet. Add your first product on the left to unlock AI content and offer recommendations."
                  : "No saved products match your search query."}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const isSelected = item.id === selectedProductId;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border bg-white p-5 transition-colors ${
                      isSelected ? "border-teal-500 bg-teal-50/20" : "border-slate-200"
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>{item.category}</span>
                          {isSelected && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-medium text-teal-700">
                                Active for AI
                              </span>
                            </>
                          )}
                        </div>
                        <h4 className="text-base font-semibold text-slate-900">
                          {item.name}
                        </h4>
                      </div>

                      <div className="font-mono text-lg font-semibold text-slate-900 tabular-nums shrink-0">
                        {item.currency || "$"}
                        {Number(item.price || 0).toFixed(2)}
                      </div>
                    </div>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.description}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(item.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          isSelected
                            ? "bg-teal-600 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>{isSelected ? "Selected" : "Use for AI"}</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => startEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-red-200 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
