"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import type { FoodItem } from "@/lib/types";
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

interface MenuManagerProps {
  foodItems: FoodItem[];
  onItemCreated: (item: FoodItem) => void;
}

export function MenuManager({ foodItems, onItemCreated }: MenuManagerProps) {
  const [foodName, setFoodName] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const handleCreateFoodItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    const numericPrice = Number(price);
    if (!foodName.trim() || !category.trim() || Number.isNaN(numericPrice) || numericPrice < 0) {
      setError("Please enter a valid food name, category, and price.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiClient<FoodItem>("/food", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          food_name: foodName.trim(),
          category: category.trim(),
          price: numericPrice,
        }),
      });

      onItemCreated(created);
      setFoodName("");
      setCategory("");
      setPrice("");
      setFeedback("Food item added to menu.");
    } catch (err: any) {
      setError(err?.message || "Could not save food item.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Add Food Item Form */}
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-5">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <CardTitle className="text-base font-semibold text-[#143628]">
            Add Food Item
          </CardTitle>
          <CardDescription className="text-xs text-[#3D6652]">
            Create a new record in <code className="rounded bg-[#D7E8DF] px-1 py-0.5">food_items</code>
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleCreateFoodItem}>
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
              <Label htmlFor="foodName" className="text-xs font-semibold text-[#183A2B]">
                Food Name
              </Label>
              <Input
                id="foodName"
                type="text"
                placeholder="e.g., Garlic Butter Chicken Rice"
                value={foodName}
                onChange={(e) => setFoodName(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A] focus-visible:border-[#245942] focus-visible:ring-2 focus-visible:ring-[#245942]/30"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-xs font-semibold text-[#183A2B]">
                Category
              </Label>
              <Input
                id="category"
                type="text"
                placeholder="e.g., Rice Meals, Beverages, Produce"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A] focus-visible:border-[#245942] focus-visible:ring-2 focus-visible:ring-[#245942]/30"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="price" className="text-xs font-semibold text-[#183A2B]">
                Unit Price (₱)
              </Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] tabular-nums placeholder:text-[#688B7A] focus-visible:border-[#245942] focus-visible:ring-2 focus-visible:ring-[#245942]/30"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
            >
              {submitting ? "Saving Item..." : "Save to Menu"}
            </Button>
          </CardContent>
        </form>
      </Card>

      {/* Full Menu List */}
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-7">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-[#143628]">
                Menu Catalog (`food_items`)
              </CardTitle>
              <CardDescription className="text-xs text-[#3D6652]">
                All food items currently available for ordering
              </CardDescription>
            </div>
            <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
              {foodItems.length} items
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {foodItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#A5C5B5] bg-[#EEF5F1] p-6 text-center">
              <p className="text-sm font-semibold text-[#194230]">
                No food items in catalog yet
              </p>
              <p className="mt-1 text-xs text-[#476E5B]">
                Use the form on the left to create your first menu item.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE9E2]">
              {foodItems.map((item, index) => (
                <div
                  key={item.food_id ?? `${item.food_name}-${index}`}
                  className="flex items-center justify-between py-3 text-sm transition-colors hover:bg-[#ECF5F0]"
                >
                  <div>
                    <p className="font-medium text-[#142B20]">{item.food_name}</p>
                    <p className="text-xs text-[#4C7360]">
                      {item.category}
                      {item.food_id ? ` · ID #${item.food_id}` : ""}
                    </p>
                  </div>
                  <span className="rounded-md border border-[#9AC2AE] bg-[#DCF0E5] px-2.5 py-1 text-xs font-semibold text-[#133B29] tabular-nums">
                    ₱{Number(item.price).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}