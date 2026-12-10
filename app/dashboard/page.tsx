"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { clearTokens } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import type { Delivery, FoodItem, Order, Supplier } from "@/lib/types";
import { MenuManager } from "@/components/MenuManager";
import { OrdersManager } from "@/components/OrdersManager";
import { SupplyManager } from "@/components/SupplyManager";
import {
  CustomersManager,
  type CustomerRecord,
} from "@/components/CustomersManager";
import { OrderItemsManager } from "@/components/OrderItemsManager";
import { CatalogActionsManager } from "@/components/CatalogActionsManager";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export type DashboardTab =
  | "overview"
  | "menu"
  | "supply"
  | "orders"
  | "customers"
  | "line-items"
  | "catalog";

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  useEffect(() => {
    if (isChecking) return;

    let active = true;
    async function loadSummary() {
      setLoadingData(true);
      setError("");
      try {
        const [
          foodsRes,
          ordersRes,
          deliveriesRes,
          suppliersRes,
          customersRes,
        ] = await Promise.allSettled([
          apiClient<FoodItem[]>("/food", { requiresAuth: true }),
          apiClient<Order[]>("/orders", { requiresAuth: true }),
          apiClient<Delivery[]>("/deliveries", { requiresAuth: true }),
          apiClient<Supplier[]>("/suppliers", { requiresAuth: true }),
          apiClient<CustomerRecord[]>("/customers", { requiresAuth: true }),
        ]);

        if (!active) return;

        if (foodsRes.status === "fulfilled" && Array.isArray(foodsRes.value)) {
          setFoodItems(foodsRes.value);
        }
        if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value)) {
          setOrders(ordersRes.value);
        }
        if (
          deliveriesRes.status === "fulfilled" &&
          Array.isArray(deliveriesRes.value)
        ) {
          setDeliveries(deliveriesRes.value);
        }
        if (
          suppliersRes.status === "fulfilled" &&
          Array.isArray(suppliersRes.value)
        ) {
          setSuppliers(suppliersRes.value);
        }
        if (
          customersRes.status === "fulfilled" &&
          Array.isArray(customersRes.value)
        ) {
          setCustomers(customersRes.value);
        }
      } catch (err: any) {
        if (active) setError(err?.message || "Failed to load supply chain data.");
      } finally {
        if (active) setLoadingData(false);
      }
    }

    loadSummary();
    return () => {
      active = false;
    };
  }, [isChecking]);

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#EBF1ED] text-sm font-medium text-[#183A2B]">
        Verifying session...
      </div>
    );
  }

  const totalOrderRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );
  const totalSupplyCost = deliveries.reduce(
    (sum, del) =>
      sum + Number(del.quantity_delivered || 0) * Number(del.cost_per_product || 0),
    0
  );
  const totalUnitsDelivered = deliveries.reduce(
    (sum, del) => sum + Number(del.quantity_delivered || 0),
    0
  );

  const handleLogout = () => {
    clearTokens();
    router.replace(CONFIG.ROUTES.LOGIN);
  };

  const tabs: { id: DashboardTab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "menu", label: `Menu (${foodItems.length})` },
    { id: "supply", label: `Deliveries & Suppliers (${deliveries.length})` },
    { id: "orders", label: `Orders (${orders.length})` },
    { id: "customers", label: `Customers (${customers.length})` },
    { id: "line-items", label: "Order Items" },
    { id: "catalog", label: "Edit / Delete" },
  ];

  return (
    <div className="min-h-screen bg-[#EBF1ED] text-[#14291F] antialiased">
      <header className="sticky top-0 z-20 border-b border-[#25523D] bg-[#143628] text-[#F1F7F4] shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#498467] bg-[#1E4D39] text-sm font-bold tracking-wide text-[#CBE8D9]">
              FS
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#9FD3B9]">
                  Food Supply Chain &amp; Ordering
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#3E7A5D] bg-[#1E4D39] px-2.5 py-0.5 text-[11px] font-medium text-[#CBE8D9]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6EE7B7]" />
                  Active Shift
                </span>
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-white">
                Operations Dashboard
              </h1>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-[#4A8568] bg-[#1D4A37] text-[#E8F4EE] hover:bg-[#275E46] hover:text-white"
          >
            Sign Out
          </Button>
        </div>

        <nav
          aria-label="Workspace sections"
          className="mx-auto flex max-w-6xl gap-1.5 overflow-x-auto border-t border-[#1F4B38] bg-[#102C20] px-6 py-2.5"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border border-[#69A889] bg-[#245942] text-white shadow-2xs"
                    : "text-[#B6D9C7] hover:bg-[#193F2F] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-6 py-7">
        {error && (
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="border-[#B7D2C4] bg-[#F7FAF8] shadow-2xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold text-[#355E4B]">
                  Food Items
                </CardDescription>
                <span className="rounded-md border border-[#B8D4C5] bg-[#E1EFE8] px-2 py-0.5 text-[11px] font-medium text-[#1D4935]">
                  Catalog
                </span>
              </div>
              <CardTitle className="pt-1 text-2xl font-bold tabular-nums text-[#12291E]">
                {foodItems.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#4A6F5D]">
              Menu listings &amp; categories
            </CardContent>
          </Card>

          <Card className="border-[#9EC2B0] bg-[#E7F2EC] shadow-2xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold text-[#234E3A]">
                  Customer Orders
                </CardDescription>
                <span className="rounded-md border border-[#8BB8A1] bg-[#CBE3D7] px-2 py-0.5 text-[11px] font-semibold text-[#143D2A]">
                  Sales
                </span>
              </div>
              <CardTitle className="pt-1 text-2xl font-bold tabular-nums text-[#102B1E]">
                {orders.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#2E5C46] tabular-nums">
              Revenue:{" "}
              <span className="font-bold text-[#143D2A]">
                ₱{totalOrderRevenue.toFixed(2)}
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#B7D2C4] bg-[#F7FAF8] shadow-2xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold text-[#355E4B]">
                  Deliveries Logged
                </CardDescription>
                <span className="rounded-md border border-[#B8D4C5] bg-[#E1EFE8] px-2 py-0.5 text-[11px] font-medium text-[#1D4935]">
                  Inbound
                </span>
              </div>
              <CardTitle className="pt-1 text-2xl font-bold tabular-nums text-[#12291E]">
                {deliveries.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#4A6F5D] tabular-nums">
              {totalUnitsDelivered} units · Spend:{" "}
              <span className="font-semibold text-[#1B4332]">
                ₱{totalSupplyCost.toFixed(2)}
              </span>
            </CardContent>
          </Card>

          <Card className="border-[#B7D2C4] bg-[#F7FAF8] shadow-2xs">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardDescription className="text-xs font-semibold text-[#355E4B]">
                  Active Suppliers
                </CardDescription>
                <span className="rounded-md border border-[#B8D4C5] bg-[#E1EFE8] px-2 py-0.5 text-[11px] font-medium text-[#1D4935]">
                  Partners
                </span>
              </div>
              <CardTitle className="pt-1 text-2xl font-bold tabular-nums text-[#12291E]">
                {suppliers.length}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-[#4A6F5D]">
              Verified external partners
            </CardContent>
          </Card>
        </section>

        {activeTab === "overview" && (
          <section className="grid gap-6 lg:grid-cols-2">
            <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
              <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold text-[#143628]">
                      Menu &amp; Pricing
                    </CardTitle>
                    <CardDescription className="text-xs text-[#3D6652]">
                      Food items, categories, and unit prices
                    </CardDescription>
                  </div>
                  <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
                    {foodItems.length} items
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {loadingData ? (
                  <div className="space-y-3 py-2">
                    <div className="h-10 animate-pulse rounded-lg bg-[#E3EFE9]" />
                    <div className="h-10 animate-pulse rounded-lg bg-[#E3EFE9]" />
                  </div>
                ) : foodItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#A5C5B5] bg-[#EEF5F1] p-6 text-center">
                    <p className="text-sm font-semibold text-[#194230]">
                      No food items listed yet
                    </p>
                    <p className="mt-1 text-xs text-[#476E5B]">
                      Add your menu dishes and prices to start taking orders and logging stock.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab("menu")}
                      className="mt-3 border-[#8CB5A0] bg-white text-xs font-semibold text-[#153C2B] hover:bg-[#DFECE5]"
                    >
                      Go to Menu →
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#DCE9E2]">
                    {foodItems.map((item, index) => (
                      <div
                        key={item.food_id ?? `${item.food_name}-${index}`}
                        className="flex items-center justify-between py-3 text-sm transition-colors hover:bg-[#ECF5F0]"
                      >
                        <div>
                          <p className="font-medium text-[#142B20]">
                            {item.food_name}
                          </p>
                          <p className="text-xs text-[#4C7360]">
                            {item.category}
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

            <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs">
              <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-semibold text-[#143628]">
                      Recent Deliveries
                    </CardTitle>
                    <CardDescription className="text-xs text-[#3D6652]">
                      Incoming stock quantities and supplier unit costs
                    </CardDescription>
                  </div>
                  <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
                    {deliveries.length} logs
                  </span>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {loadingData ? (
                  <div className="space-y-3 py-2">
                    <div className="h-10 animate-pulse rounded-lg bg-[#E3EFE9]" />
                    <div className="h-10 animate-pulse rounded-lg bg-[#E3EFE9]" />
                  </div>
                ) : deliveries.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#A5C5B5] bg-[#EEF5F1] p-6 text-center">
                    <p className="text-sm font-semibold text-[#194230]">
                      No supply deliveries recorded yet
                    </p>
                    <p className="mt-1 text-xs text-[#476E5B]">
                      Register suppliers and log incoming food deliveries with unit costs.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab("supply")}
                      className="mt-3 border-[#8CB5A0] bg-white text-xs font-semibold text-[#153C2B] hover:bg-[#DFECE5]"
                    >
                      Log Delivery →
                    </Button>
                  </div>
                ) : (
                  <div className="divide-y divide-[#DCE9E2]">
                    {deliveries.map((del, index) => (
                      <div
                        key={del.delivery_id ?? `${del.food_id}-${index}`}
                        className="flex items-center justify-between py-3 text-sm transition-colors hover:bg-[#ECF5F0]"
                      >
                        <div>
                          <p className="font-medium text-[#142B20]">
                            {del.food_name ?? `Food #${del.food_id}`} · Supplier #
                            {del.supplier_id}
                          </p>
                          <p className="text-xs text-[#4C7360] tabular-nums">
                            Quantity delivered: {del.quantity_delivered}
                          </p>
                        </div>
                        <span className="rounded-md border border-[#B5D0C2] bg-[#E3EFE9] px-2.5 py-1 text-xs font-semibold text-[#1A4230] tabular-nums">
                          ₱{Number(del.cost_per_product).toFixed(2)} / unit
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        )}

        {activeTab === "menu" && (
          <MenuManager
            foodItems={foodItems}
            onItemCreated={(newItem) =>
              setFoodItems((prev) => [
                {
                  ...newItem,
                  food_id: newItem.food_id ?? Date.now(),
                },
                ...prev,
              ])
            }
          />
        )}

        {activeTab === "supply" && (
          <SupplyManager
            deliveries={deliveries}
            suppliers={suppliers}
            foodItems={foodItems}
            onDeliveryCreated={(newDelivery) =>
              setDeliveries((prev) => [newDelivery, ...prev])
            }
            onSupplierCreated={(newSupplier) =>
              setSuppliers((prev) => [newSupplier, ...prev])
            }
          />
        )}

        {activeTab === "orders" && (
          <OrdersManager
            orders={orders}
            foodItems={foodItems}
            onOrderCreated={(newOrder) =>
              setOrders((prev) => [newOrder, ...prev])
            }
          />
        )}

        {activeTab === "customers" && (
          <CustomersManager
            customers={customers}
            onCustomerCreated={(newCustomer) =>
              setCustomers((prev) => [newCustomer, ...prev])
            }
          />
        )}

        {activeTab === "line-items" && (
          <OrderItemsManager
            orders={orders}
            foodItems={foodItems}
            onOrderUpdated={(updatedOrder) =>
              setOrders((prev) =>
                prev.map((ord) =>
                  ord.order_id === updatedOrder.order_id ? updatedOrder : ord
                )
              )
            }
          />
        )}

        {activeTab === "catalog" && (
          <CatalogActionsManager
            foodItems={foodItems}
            suppliers={suppliers}
            onFoodUpdated={(updatedFood) =>
              setFoodItems((prev) =>
                prev.map((item) =>
                  item.food_id === updatedFood.food_id ? updatedFood : item
                )
              )
            }
            onFoodDeleted={(deletedFoodId) =>
              setFoodItems((prev) =>
                prev.filter((item) => item.food_id !== deletedFoodId)
              )
            }
            onSupplierDeleted={(deletedSupplierId) =>
              setSuppliers((prev) =>
                prev.filter((sup) => sup.supplier_id !== deletedSupplierId)
              )
            }
          />
        )}
      </main>
    </div>
  );
}