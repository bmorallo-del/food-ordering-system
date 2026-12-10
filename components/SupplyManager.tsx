"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
import type { DashboardTab } from "@/app/dashboard/page";
import type { Delivery, FoodItem, Supplier } from "@/lib/types";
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

interface SupplyManagerProps {
  deliveries: Delivery[];
  suppliers: Supplier[];
  foodItems: FoodItem[];
  onDeliveryCreated: (delivery: Delivery) => void;
  onSupplierCreated: (supplier: Supplier) => void;
  onNavigateTab?: (tab: DashboardTab) => void;
}

export function SupplyManager({
  deliveries,
  suppliers,
  foodItems,
  onDeliveryCreated,
  onSupplierCreated,
  onNavigateTab,
}: SupplyManagerProps) {
  const [supplierName, setSupplierName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [supplierEmail, setSupplierEmail] = useState("");
  const [savingSupplier, setSavingSupplier] = useState(false);

  const [selectedFoodId, setSelectedFoodId] = useState<string>(
    foodItems[0]?.food_id ? String(foodItems[0].food_id) : ""
  );
  const [selectedSupplierId, setSelectedSupplierId] = useState<string>(
    suppliers[0]?.supplier_id ? String(suppliers[0].supplier_id) : ""
  );
  const [quantityDelivered, setQuantityDelivered] = useState("1");
  const [costPerProduct, setCostPerProduct] = useState("");
  const [savingDelivery, setSavingDelivery] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const activeFoodId =
    selectedFoodId || (foodItems[0]?.food_id ? String(foodItems[0].food_id) : "");
  const activeSupplierId =
    selectedSupplierId ||
    (suppliers[0]?.supplier_id ? String(suppliers[0].supplier_id) : "");

  const handleAddSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!supplierName.trim() || !contactNumber.trim() || !supplierEmail.trim()) {
      setError("Please fill in supplier name, contact number, and email.");
      return;
    }

    setSavingSupplier(true);
    try {
      const created = await apiClient<Supplier>("/suppliers", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          supplier_name: supplierName.trim(),
          contact_number: contactNumber.trim(),
          email: supplierEmail.trim(),
        }),
      });

      const normalized: Supplier = {
        ...created,
        supplier_id: created?.supplier_id ?? Date.now(),
        supplier_name: created?.supplier_name ?? supplierName.trim(),
        contact_number: created?.contact_number ?? contactNumber.trim(),
        email: created?.email ?? supplierEmail.trim(),
      };

      onSupplierCreated(normalized);
      setSelectedSupplierId(String(normalized.supplier_id));
      setSupplierName("");
      setContactNumber("");
      setSupplierEmail("");
      setFeedback("Supplier added.");
    } catch (err: any) {
      setError(err?.message || "Could not add supplier.");
    } finally {
      setSavingSupplier(false);
    }
  };

  const handleLogDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    const foodIdNum = Number(activeFoodId);
    const supplierIdNum = Number(activeSupplierId);
    const qtyNum = Number(quantityDelivered);
    const costNum = Number(costPerProduct);

    if (
      Number.isNaN(foodIdNum) ||
      foodIdNum <= 0 ||
      Number.isNaN(supplierIdNum) ||
      supplierIdNum <= 0 ||
      Number.isNaN(qtyNum) ||
      qtyNum <= 0 ||
      Number.isNaN(costNum) ||
      costNum < 0
    ) {
      setError("Select a food item and supplier, then enter valid quantity and unit cost.");
      return;
    }

    setSavingDelivery(true);
    try {
      const created = await apiClient<Delivery>("/deliveries", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          food_id: foodIdNum,
          supplier_id: supplierIdNum,
          quantity_delivered: qtyNum,
          cost_per_product: costNum,
        }),
      });

      const matchedFood = foodItems.find((f) => f.food_id === foodIdNum);
      const matchedSupplier = suppliers.find((s) => s.supplier_id === supplierIdNum);

      const normalized: Delivery = {
        ...created,
        delivery_id: created?.delivery_id ?? Date.now(),
        food_id: created?.food_id ?? foodIdNum,
        supplier_id: created?.supplier_id ?? supplierIdNum,
        food_name: created?.food_name ?? matchedFood?.food_name,
        supplier_name: created?.supplier_name ?? matchedSupplier?.supplier_name,
        quantity_delivered: Number(created?.quantity_delivered ?? qtyNum),
        cost_per_product: Number(created?.cost_per_product ?? costNum),
      };

      onDeliveryCreated(normalized);
      setQuantityDelivered("1");
      setCostPerProduct("");
      setFeedback("Delivery logged.");
    } catch (err: any) {
      setError(err?.message || "Could not log delivery.");
    } finally {
      setSavingDelivery(false);
    }
  };

  return (
    <div className="space-y-6">
      {(error || feedback) && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            error
              ? "border-rose-300 bg-rose-50 text-rose-800"
              : "border-[#8BB8A1] bg-[#E3EFE9] font-medium text-[#143D2A]"
          }`}
        >
          {error || feedback}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Log Delivery Form */}
        <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
          <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
            <CardTitle className="text-base font-semibold text-[#143628]">
              Log Stock Delivery
            </CardTitle>
            <CardDescription className="text-xs text-[#3D6652]">
              Record incoming stock in{" "}
              <code className="rounded bg-[#D7E8DF] px-1 py-0.5">deliveries</code> with supplier &amp; unit cost
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleLogDelivery}>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="deliveryFood" className="text-xs font-semibold text-[#183A2B]">
                  Food Item
                </Label>
                <select
                  id="deliveryFood"
                  value={activeFoodId}
                  onChange={(e) => setSelectedFoodId(e.target.value)}
                  disabled={foodItems.length === 0}
                  className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#EEF5F1] px-3 text-sm text-[#14291F] focus:border-[#245942] focus:outline-none focus:ring-2 focus:ring-[#245942]/30"
                >
                  {foodItems.length === 0 ? (
                    <option value="">Add a food item in Menu first</option>
                  ) : (
                    foodItems.map((food) => (
                      <option key={food.food_id} value={String(food.food_id)}>
                        {food.food_name} (#{food.food_id})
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
                  htmlFor="deliverySupplier"
                  className="text-xs font-semibold text-[#183A2B]"
                >
                  Supplier
                </Label>
                <select
                  id="deliverySupplier"
                  value={activeSupplierId}
                  onChange={(e) => setSelectedSupplierId(e.target.value)}
                  disabled={suppliers.length === 0}
                  className="h-10 w-full rounded-lg border border-[#B7D2C4] bg-[#EEF5F1] px-3 text-sm text-[#14291F] focus:border-[#245942] focus:outline-none focus:ring-2 focus:ring-[#245942]/30"
                >
                  {suppliers.length === 0 ? (
                    <option value="">Add a supplier on the right first</option>
                  ) : (
                    suppliers.map((sup) => (
                      <option key={sup.supplier_id} value={String(sup.supplier_id)}>
                        {sup.supplier_name} (#{sup.supplier_id})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="qtyDelivered"
                    className="text-xs font-semibold text-[#183A2B]"
                  >
                    Quantity Delivered
                  </Label>
                  <Input
                    id="qtyDelivered"
                    type="number"
                    min="1"
                    value={quantityDelivered}
                    onChange={(e) => setQuantityDelivered(e.target.value)}
                    required
                    className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] tabular-nums"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="costPerUnit"
                    className="text-xs font-semibold text-[#183A2B]"
                  >
                    Cost per Product (₱)
                  </Label>
                  <Input
                    id="costPerUnit"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={costPerProduct}
                    onChange={(e) => setCostPerProduct(e.target.value)}
                    required
                    className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] tabular-nums"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={savingDelivery}
                className="h-10 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
              >
                {savingDelivery ? "Logging Delivery..." : "Record Delivery"}
              </Button>
            </CardContent>
          </form>
        </Card>

        {/* Add Supplier Form */}
        <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
          <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
            <CardTitle className="text-base font-semibold text-[#143628]">
              Add Supplier
            </CardTitle>
            <CardDescription className="text-xs text-[#3D6652]">
              Register external food suppliers and contact details
            </CardDescription>
          </CardHeader>

          <form onSubmit={handleAddSupplier}>
            <CardContent className="space-y-4 pt-5">
              <div className="space-y-1.5">
                <Label htmlFor="supplierName" className="text-xs font-semibold text-[#183A2B]">
                  Supplier Name
                </Label>
                <Input
                  id="supplierName"
                  type="text"
                  placeholder="e.g., Bicol Fresh Produce Co."
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  required
                  className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contactNumber" className="text-xs font-semibold text-[#183A2B]">
                  Contact Number
                </Label>
                <Input
                  id="contactNumber"
                  type="text"
                  placeholder="e.g., 09171234567"
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  required
                  className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="supplierEmail" className="text-xs font-semibold text-[#183A2B]">
                  Email
                </Label>
                <Input
                  id="supplierEmail"
                  type="email"
                  placeholder="supplier@example.com"
                  value={supplierEmail}
                  onChange={(e) => setSupplierEmail(e.target.value)}
                  required
                  className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A]"
                />
              </div>

              <Button
                type="submit"
                disabled={savingSupplier}
                className="h-10 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
              >
                {savingSupplier ? "Saving Supplier..." : "Save Supplier"}
              </Button>
            </CardContent>
          </form>
        </Card>
      </div>

      {/* Suppliers Directory */}
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-[#143628]">
                Suppliers Directory
              </CardTitle>
              <CardDescription className="text-xs text-[#3D6652]">
                External food supply partners
              </CardDescription>
            </div>
            <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
              {suppliers.length} suppliers
            </span>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {suppliers.length === 0 ? (
            <p className="text-sm text-[#4C7360]">No suppliers recorded yet.</p>
          ) : (
            <div className="divide-y divide-[#DCE9E2]">
              {suppliers.map((sup, index) => (
                <div
                  key={sup.supplier_id ?? `${sup.supplier_name}-${index}`}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-[#142B20]">
                      {sup.supplier_name} (#{sup.supplier_id})
                    </p>
                    <p className="text-xs text-[#4C7360]">
                      {sup.contact_number} · {sup.email}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}