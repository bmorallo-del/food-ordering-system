"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import type { DashboardTab } from "@/app/dashboard/page";
import type { CustomerRecord } from "@/components/CustomersManager";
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

interface OrdersManagerProps {
  orders: Order[];
  foodItems: FoodItem[];
  customers?: CustomerRecord[];
  onOrderCreated: (order: Order) => void;
  onNavigateTab?: (tab: DashboardTab) => void;
}

export function OrdersManager({
  orders,
  foodItems,
  customers = [],
  onOrderCreated,
  onNavigateTab,
}: OrdersManagerProps) {
  const [customerId, setCustomerId] = useState("");
  const [selectedFoodId, setSelectedFoodId] = useState<string>(
    foodItems[0]?.food_id ? String(foodItems[0].food_id) : ""
  );
  const [quantity, setQuantity] = useState("1");
  const [lineItems, setLineItems] = useState<OrderItemInput[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const activeFoodId =
    selectedFoodId || (foodItems[0]?.food_id ? String(foodItems[0].food_id) : "");

  const activeCustomerId =
    customerId || (customers[0]?.customer_id ? String(customers[0].customer_id) : "");

  const handleAddLineItem = () => {
    setError("");
    const food = foodItems.find((item) => String(item.food_id) === activeFoodId);
    const qty = Number(quantity);

    if (!food || Number.isNaN(qty) || qty < 1) {
      setError("Select a valid food item and enter a quantity of at least 1.");
      return;
    }

    const unitPrice = Number(food.price);
    setLineItems((prev) => [
      ...prev,
      {
        food_id: food.food_id,
        quantity: qty,
        price_at_purchase: unitPrice,
      },
    ]);
    setQuantity("1");
  };

  const handleRemoveLineItem = (indexToRemove: number) => {
    setLineItems((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const computedTotal = lineItems.reduce(
    (sum, line) => sum + Number(line.quantity) * Number(line.price_at_purchase ?? 0),
    0
  );

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    const numericCustomerId = Number(activeCustomerId);
    if (Number.isNaN(numericCustomerId) || numericCustomerId <= 0) {
      setError("Please select a customer or enter a valid numeric Customer ID.");
      return;
    }

    if (lineItems.length === 0) {
      setError("Add at least one food item to the order before saving.");
      return;
    }

    const matchedCustomer = customers.find(
      (c) => Number(c.customer_id) === numericCustomerId
    );

    setSubmitting(true);
    try {
      const created = await apiClient<Order>("/orders", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          customer_id: numericCustomerId,
          total_amount: Number(computedTotal.toFixed(2)),
          items: lineItems,
        }),
      });

      const orderId = created?.order_id ?? Date.now();
      const mappedLineItems: OrderItem[] = lineItems.map((item, idx) => ({
        ...item,
        order_item_id: Date.now() + idx,
        order_id: orderId,
        price_at_purchase: Number(item.price_at_purchase ?? 0),
      }));

      const normalizedOrder: Order = {
        ...created,
        order_id: orderId,
        customer_id: created?.customer_id ?? numericCustomerId,
        customer_name: created?.customer_name ?? matchedCustomer?.customer_name,
        total_amount: Number(created?.total_amount ?? computedTotal),
        items: created?.items ?? mappedLineItems,
      };

      onOrderCreated(normalizedOrder);
      setCustomerId("");
      setLineItems([]);
      setFeedback("Order saved successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save the order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-5">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <CardTitle className="text-base font-semibold text-[#143628]">
            New Customer Order
          </CardTitle>
          <CardDescription className="text-xs text-[#3D6652]">
            Build <code className="rounded bg-[#D7E8DF] px-1 py-0.5">orders</code> &amp;{" "}
            <code className="rounded bg-[#D7E8DF] px-1 py-0.5">order_items</code>
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleCreateOrder}>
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
                htmlFor={customers.length > 0 ? "customerSelect" : "customerId"}
                className="text-xs font-semibold text-[#183A2B]"
              >
                Customer
              </Label>
              {customers.length > 0 ? (
                <select
                  id="customerSelect"
                  value={activeCustomerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#EEF5F1] px-3 text-sm text-[#14291F] focus:border-[#245942] focus:outline-none focus:ring-2 focus:ring-[#245942]/30"
                >
                  {customers.map((cust) => (
                    <option key={cust.customer_id} value={String(cust.customer_id)}>
                      {cust.customer_name} (#{cust.customer_id})
                    </option>
                  ))}
                </select>
              ) : (
                <div className="space-y-1.5">
                  <Input
                    id="customerId"
                    type="number"
                    min="1"
                    placeholder="e.g., 1"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    required
                    className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] tabular-nums placeholder:text-[#688B7A] focus-visible:border-[#245942] focus-visible:ring-2 focus-visible:ring-[#245942]/30"
                  />
                  {onNavigateTab && (
                    <button
                      type="button"
                      onClick={() => onNavigateTab("customers")}
                      className="text-[11px] font-medium text-[#1A4B35] underline-offset-2 hover:underline"
                    >
                      Add Customer →
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-xl border border-[#C7DDD2] bg-[#EEF5F1] p-3.5">
              <p className="text-xs font-semibold text-[#183A2B]">
                Add Order Item
              </p>

              <div className="space-y-1">
                <Label htmlFor="foodSelect" className="text-[11px] font-medium text-[#355E4B]">
                  Food Item
                </Label>
                <select
                  id="foodSelect"
                  value={activeFoodId}
                  onChange={(e) => setSelectedFoodId(e.target.value)}
                  disabled={foodItems.length === 0}
                  className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#F8FBF9] px-3 text-sm text-[#14291F] focus:border-[#245942] focus:outline-none focus:ring-2 focus:ring-[#245942]/30"
                >
                  {foodItems.length === 0 ? (
                    <option value="">No food items available yet</option>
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

              <div className="flex items-end gap-2.5">
                <div className="w-28 space-y-1">
                  <Label htmlFor="lineQty" className="text-[11px] font-medium text-[#355E4B]">
                    Quantity
                  </Label>
                  <Input
                    id="lineQty"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="h-10 rounded-lg border-[#B7D2C4] bg-[#F8FBF9] text-sm text-[#14291F] tabular-nums"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddLineItem}
                  disabled={foodItems.length === 0}
                  className="h-10 flex-1 rounded-lg border-[#4A8568] bg-[#E3EFE9] text-xs font-semibold text-[#143628] hover:bg-[#D2E6DC]"
                >
                  + Add Item
                </Button>
              </div>
            </div>

            {lineItems.length > 0 && (
              <div className="space-y-2 rounded-xl border border-[#C7DDD2] bg-white p-3">
                <div className="flex items-center justify-between text-xs font-semibold text-[#183A2B]">
                  <span>Selected Items ({lineItems.length})</span>
                  <span className="tabular-nums">Total: ₱{computedTotal.toFixed(2)}</span>
                </div>
                <div className="divide-y divide-[#E4EFE9]">
                  {lineItems.map((line, idx) => {
                    const matchedFood = foodItems.find((f) => f.food_id === line.food_id);
                    const lineSubtotal =
                      Number(line.quantity) * Number(line.price_at_purchase ?? 0);
                    return (
                      <div
                        key={`${line.food_id}-${idx}`}
                        className="flex items-center justify-between py-2 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#14291F]">
                            {matchedFood?.food_name ?? `Food #${line.food_id}`}
                          </p>
                          <p className="text-[#4C7360] tabular-nums">
                            {line.quantity} × ₱{Number(line.price_at_purchase ?? 0).toFixed(2)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#133B29] tabular-nums">
                            ₱{lineSubtotal.toFixed(2)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveLineItem(idx)}
                            className="rounded px-1.5 py-0.5 text-[11px] font-medium text-rose-700 hover:bg-rose-50"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between rounded-lg border border-[#B7D2C4] bg-[#E6F1EB] px-3.5 py-2.5 text-sm">
              <span className="font-medium text-[#183A2B]">Order Total</span>
              <span className="font-bold text-[#12291E] tabular-nums">
                ₱{computedTotal.toFixed(2)}
              </span>
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
            >
              {submitting ? "Saving Order..." : "Submit Order"}
            </Button>
          </CardContent>
        </form>
      </Card>

      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-7">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-[#143628]">
                Order Log
              </CardTitle>
              <CardDescription className="text-xs text-[#3D6652]">
                Recorded customer orders and transaction totals
              </CardDescription>
            </div>
            <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
              {orders.length} orders
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#A5C5B5] bg-[#EEF5F1] p-6 text-center">
              <p className="text-sm font-semibold text-[#194230]">
                No customer orders recorded yet
              </p>
              <p className="mt-1 text-xs text-[#476E5B]">
                Add items on the left and submit an order to log it here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE9E2]">
              {orders.map((order, index) => (
                <div
                  key={order.order_id ?? `${order.customer_id}-${index}`}
                  className="flex items-center justify-between py-3 text-sm transition-colors hover:bg-[#ECF5F0]"
                >
                  <div>
                    <p className="font-medium text-[#142B20] tabular-nums">
                      Order #{order.order_id} · Customer #{order.customer_id}
                    </p>
                    <p className="text-xs text-[#4C7360]">
                      {order.customer_name ?? "Customer record"}
                      {order.items?.length ? ` · ${order.items.length} line item(s)` : ""}
                    </p>
                  </div>
                  <span className="rounded-md border border-[#9AC2AE] bg-[#DCF0E5] px-2.5 py-1 text-xs font-semibold text-[#133B29] tabular-nums">
                    ₱{Number(order.total_amount).toFixed(2)}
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