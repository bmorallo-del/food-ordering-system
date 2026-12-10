"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import type { DashboardTab } from "@/app/dashboard/page";
import type { FoodItem, Order, OrderItem, OrderItemInput } from "@/lib/types";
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

interface OrderItemsManagerProps {
  orders: Order[];
  foodItems: FoodItem[];
  onOrderUpdated?: (updatedOrder: Order) => void;
  onNavigateTab?: (tab: DashboardTab) => void;
}

export function OrderItemsManager({
  orders,
  foodItems,
  onOrderUpdated,
  onNavigateTab,
}: OrderItemsManagerProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orders[0]?.order_id ? String(orders[0].order_id) : ""
  );
  const [selectedFoodId, setSelectedFoodId] = useState<string>(
    foodItems[0]?.food_id ? String(foodItems[0].food_id) : ""
  );
  const [quantity, setQuantity] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const activeOrderId =
    selectedOrderId || (orders[0]?.order_id ? String(orders[0].order_id) : "");
  const activeFoodId =
    selectedFoodId || (foodItems[0]?.food_id ? String(foodItems[0].food_id) : "");

  const currentOrder = orders.find(
    (o) => String(o.order_id) === activeOrderId
  );

  const handleAddItemToOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    const orderIdNum = Number(activeOrderId);
    const foodIdNum = Number(activeFoodId);
    const qtyNum = Number(quantity);
    const food = foodItems.find((f) => f.food_id === foodIdNum);

    if (
      Number.isNaN(orderIdNum) ||
      orderIdNum <= 0 ||
      !food ||
      Number.isNaN(qtyNum) ||
      qtyNum < 1
    ) {
      setError("Select an order, food item, and valid quantity.");
      return;
    }

    const priceAtPurchase = Number(food.price);
    const newLineItem: OrderItemInput = {
      food_id: food.food_id,
      quantity: qtyNum,
      price_at_purchase: priceAtPurchase,
    };

    setSubmitting(true);
    try {
      await apiClient(`/orders/${orderIdNum}/items`, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify(newLineItem),
      });

      if (currentOrder && onOrderUpdated) {
        const existingItems = currentOrder.items ?? [];
        const addedSubtotal = qtyNum * priceAtPurchase;
        const addedLineItem: OrderItem = {
          ...newLineItem,
          order_item_id: Date.now(),
          order_id: orderIdNum,
          price_at_purchase: priceAtPurchase,
        };
        onOrderUpdated({
          ...currentOrder,
          items: [...existingItems, addedLineItem],
          total_amount: Number(currentOrder.total_amount || 0) + addedSubtotal,
        });
      }

      setQuantity("1");
      setFeedback("Item added to order.");
    } catch (err: any) {
      setError(err?.message || "Could not add item to order.");
    } finally {
      setSubmitting(false);
    }
  };

  const existingItems = currentOrder?.items ?? [];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-5">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <CardTitle className="text-base font-semibold text-[#143628]">
            Add Order Item
          </CardTitle>
          <CardDescription className="text-xs text-[#3D6652]">
            Add menu items with current unit price to an existing order
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleAddItemToOrder}>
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
                htmlFor="targetOrder"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Select Order
              </Label>
              <select
                id="targetOrder"
                value={activeOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                disabled={orders.length === 0}
                className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#EEF5F1] px-3 text-sm text-[#14291F]"
              >
                {orders.length === 0 ? (
                  <option value="">No orders available</option>
                ) : (
                  orders.map((ord) => (
                    <option key={ord.order_id} value={String(ord.order_id)}>
                      Order #{ord.order_id} · Customer #{ord.customer_id}
                    </option>
                  ))
                )}
              </select>
              {orders.length === 0 && onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("orders")}
                  className="pt-0.5 text-[11px] font-medium text-[#1A4B35] underline-offset-2 hover:underline"
                >
                  Create an Order →
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="lineFoodItem"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Food Item
              </Label>
              <select
                id="lineFoodItem"
                value={activeFoodId}
                onChange={(e) => setSelectedFoodId(e.target.value)}
                disabled={foodItems.length === 0}
                className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#EEF5F1] px-3 text-sm text-[#14291F]"
              >
                {foodItems.length === 0 ? (
                  <option value="">No food items available</option>
                ) : (
                  foodItems.map((food) => (
                    <option key={food.food_id} value={String(food.food_id)}>
                      {food.food_name} — ₱{Number(food.price).toFixed(2)}
                    </option>
                  ))
                )}
              </select>
              {foodItems.length === 0 && onNavigateTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab("menu")}
                  className="pt-0.5 text-[11px] font-medium text-[#1A4B35] underline-offset-2 hover:underline"
                >
                  Go to Menu →
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="itemQty"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Quantity
              </Label>
              <Input
                id="itemQty"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] tabular-nums"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting || orders.length === 0 || foodItems.length === 0}
              className="h-10 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
            >
              {submitting ? "Adding Item..." : "Add Item to Order"}
            </Button>
          </CardContent>
        </form>
      </Card>

      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-7">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-[#143628]">
                Order Items Breakdown
              </CardTitle>
              <CardDescription className="text-xs text-[#3D6652]">
                {currentOrder
                  ? `Showing items for Order #${currentOrder.order_id} · Total ₱${Number(
                      currentOrder.total_amount || 0
                    ).toFixed(2)}`
                  : "Select an order to inspect items"}
              </CardDescription>
            </div>
            <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
              {existingItems.length} items
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {existingItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#A5C5B5] bg-[#EEF5F1] p-6 text-center">
              <p className="text-sm font-semibold text-[#194230]">
                No items attached to this order yet
              </p>
              <p className="mt-1 text-xs text-[#476E5B]">
                Use the form on the left to add a food item and quantity.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE9E2]">
              {existingItems.map((line, idx) => {
                const matched = foodItems.find((f) => f.food_id === line.food_id);
                const price = Number(line.price_at_purchase ?? matched?.price ?? 0);
                const subtotal = Number(line.quantity) * price;
                return (
                  <div
                    key={`${line.food_id}-${idx}`}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-[#142B20]">
                        {matched?.food_name ?? `Food #${line.food_id}`}
                      </p>
                      <p className="text-xs text-[#4C7360] tabular-nums">
                        Qty: {line.quantity} · Unit Price: ₱{price.toFixed(2)}
                      </p>
                    </div>
                    <span className="rounded-md border border-[#9AC2AE] bg-[#DCF0E5] px-2.5 py-1 text-xs font-semibold text-[#133B29] tabular-nums">
                      ₱{subtotal.toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}