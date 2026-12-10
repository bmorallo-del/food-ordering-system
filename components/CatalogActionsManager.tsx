"use client";

import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api";
import type { FoodItem, Supplier } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface CatalogActionsManagerProps {
  foodItems: FoodItem[];
  suppliers: Supplier[];
  onFoodUpdated: (item: FoodItem) => void;
  onFoodDeleted: (foodId: number) => void;
  onSupplierDeleted: (supplierId: number) => void;
}

export function CatalogActionsManager({
  foodItems,
  suppliers,
  onFoodUpdated,
  onFoodDeleted,
  onSupplierDeleted,
}: CatalogActionsManagerProps) {
  const [selectedFoodId, setSelectedFoodId] = useState<string>(
    foodItems[0]?.food_id ? String(foodItems[0].food_id) : ""
  );
  const activeFoodId =
    selectedFoodId || (foodItems[0]?.food_id ? String(foodItems[0].food_id) : "");
  const activeFood = foodItems.find((f) => String(f.food_id) === activeFoodId);

  const [editName, setEditName] = useState(activeFood?.food_name ?? "");
  const [editCategory, setEditCategory] = useState(activeFood?.category ?? "");
  const [editPrice, setEditPrice] = useState(
    activeFood ? String(activeFood.price) : ""
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (foodItems.length === 0) {
      setSelectedFoodId("");
      setEditName("");
      setEditCategory("");
      setEditPrice("");
      return;
    }

    const currentItem =
      foodItems.find((f) => String(f.food_id) === selectedFoodId) ?? foodItems[0];
    setSelectedFoodId(String(currentItem.food_id));
    setEditName(currentItem.food_name);
    setEditCategory(currentItem.category);
    setEditPrice(String(currentItem.price));
  }, [foodItems, selectedFoodId]);

  const handleLoadFoodIntoEditor = (foodIdStr: string) => {
    setSelectedFoodId(foodIdStr);
    setFeedback("");
    setError("");
    const found = foodItems.find((f) => String(f.food_id) === foodIdStr);
    if (found) {
      setEditName(found.food_name);
      setEditCategory(found.category);
      setEditPrice(String(found.price));
    }
  };

  const handleUpdateFood = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    const idNum = Number(activeFoodId);
    const priceNum = Number(editPrice);
    const nextName = (editName || activeFood?.food_name || "").trim();
    const nextCategory = (editCategory || activeFood?.category || "").trim();
    const nextPrice = Number.isNaN(priceNum) ? Number(activeFood?.price) : priceNum;

    if (!idNum || !nextName || !nextCategory || Number.isNaN(nextPrice) || nextPrice < 0) {
      setError("Select a food item and enter valid updated values.");
      return;
    }

    setBusy(true);
    try {
      const updated = await apiClient<FoodItem>(`/food/${idNum}`, {
        method: "PATCH",
        requiresAuth: true,
        body: JSON.stringify({
          food_name: nextName,
          category: nextCategory,
          price: nextPrice,
        }),
      });

      onFoodUpdated({
        ...activeFood,
        ...updated,
        food_id: idNum,
        food_name: updated?.food_name ?? nextName,
        category: updated?.category ?? nextCategory,
        price: Number(updated?.price ?? nextPrice),
      });
      setFeedback(`Updated Food #${idNum}.`);
    } catch (err: any) {
      setError(err?.message || "Could not update food item.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteFood = async () => {
    setError("");
    setFeedback("");
    const idNum = Number(activeFoodId);
    if (!idNum) return;

    setBusy(true);
    try {
      await apiClient(`/food/${idNum}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      onFoodDeleted(idNum);
      setSelectedFoodId("");
      setEditName("");
      setEditCategory("");
      setEditPrice("");
      setFeedback(`Deleted Food #${idNum}.`);
    } catch (err: any) {
      setError(err?.message || "Could not delete food item.");
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSupplier = async (supplierId?: number) => {
    if (!supplierId) return;
    setError("");
    setFeedback("");
    setBusy(true);
    try {
      await apiClient(`/suppliers/${supplierId}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      onSupplierDeleted(supplierId);
      setFeedback(`Removed Supplier #${supplierId}.`);
    } catch (err: any) {
      setError(err?.message || "Could not delete supplier.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <CardTitle className="text-base font-semibold text-[#143628]">
            Edit or Remove Food Item
          </CardTitle>
          <CardDescription className="text-xs text-[#3D6652]">
            Update menu details or remove items via{" "}
            <code className="rounded bg-[#D7E8DF] px-1 py-0.5">/food/:id</code>
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleUpdateFood}>
          <CardContent className="space-y-4 pt-5">
            {error && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs text-rose-800">
                {error}
              </div>
            )}
            {feedback && (
              <div className="rounded-lg border border-[#8BB8A1] bg-[#E3EFE9] px-3 py-2 text-xs font-medium text-[#143D2A]">
                {feedback}
              </div>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="manageFoodSelect"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Choose Food Item
              </Label>
              <select
                id="manageFoodSelect"
                value={activeFoodId}
                onChange={(e) => handleLoadFoodIntoEditor(e.target.value)}
                disabled={foodItems.length === 0}
                className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#EEF5F1] px-3 text-sm text-[#14291F]"
              >
                {foodItems.length === 0 ? (
                  <option value="">No food items available</option>
                ) : (
                  foodItems.map((f) => (
                    <option key={f.food_id} value={String(f.food_id)}>
                      {f.food_name} (#{f.food_id}) — ₱{Number(f.price).toFixed(2)}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="editFoodName" className="text-xs font-semibold text-[#183A2B]">
                Updated Food Name
              </Label>
              <Input
                id="editFoodName"
                type="text"
                placeholder={activeFood?.food_name || "Food name"}
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="editFoodCategory"
                  className="text-xs font-semibold text-[#183A2B]"
                >
                  Updated Category
                </Label>
                <Input
                  id="editFoodCategory"
                  type="text"
                  placeholder={activeFood?.category || "Category"}
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="editFoodPrice" className="text-xs font-semibold text-[#183A2B]">
                  Updated Price (₱)
                </Label>
                <Input
                  id="editFoodPrice"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder={activeFood ? String(activeFood.price) : "0.00"}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] tabular-nums"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="submit"
                disabled={busy || !activeFoodId}
                className="h-10 flex-1 rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
              >
                {busy ? "Working..." : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy || !activeFoodId}
                onClick={handleDeleteFood}
                className="h-10 rounded-lg border-rose-300 bg-rose-50 px-4 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
              >
                Delete Item
              </Button>
            </div>
          </CardContent>
        </form>
      </Card>

      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <CardTitle className="text-base font-semibold text-[#143628]">
            Remove Suppliers
          </CardTitle>
          <CardDescription className="text-xs text-[#3D6652]">
            Clean up test or inactive records via{" "}
            <code className="rounded bg-[#D7E8DF] px-1 py-0.5">/suppliers/:id</code>
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {suppliers.length === 0 ? (
            <p className="text-sm text-[#4C7360]">No suppliers to manage.</p>
          ) : (
            <div className="divide-y divide-[#DCE9E2]">
              {suppliers.map((sup, idx) => (
                <div
                  key={sup.supplier_id ?? `${sup.supplier_name}-${idx}`}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#142B20]">
                      {sup.supplier_name} (#{sup.supplier_id})
                    </p>
                    <p className="text-xs text-[#4C7360]">{sup.email}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy || !sup.supplier_id}
                    onClick={() => handleDeleteSupplier(sup.supplier_id)}
                    className="h-8 rounded-md border-rose-300 bg-rose-50 px-3 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}