"use client";

import { useState } from "react";
import { apiClient } from "@/lib/api";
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

export interface CustomerRecord {
  customer_id?: number;
  customer_name: string;
  contact_number: string;
  email: string;
}

interface CustomersManagerProps {
  customers: CustomerRecord[];
  onCustomerCreated: (customer: CustomerRecord) => void;
}

export function CustomersManager({
  customers,
  onCustomerCreated,
}: CustomersManagerProps) {
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setFeedback("");

    if (!customerName.trim() || !contactNumber.trim() || !email.trim()) {
      setError("Please fill in customer name, contact number, and email.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiClient<CustomerRecord>("/customers", {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          customer_name: customerName.trim(),
          contact_number: contactNumber.trim(),
          email: email.trim(),
        }),
      });

      const normalized: CustomerRecord = {
        ...created,
        customer_id: created?.customer_id ?? Date.now(),
        customer_name: created?.customer_name ?? customerName.trim(),
        contact_number: created?.contact_number ?? contactNumber.trim(),
        email: created?.email ?? email.trim(),
      };

      onCustomerCreated(normalized);
      setCustomerName("");
      setContactNumber("");
      setEmail("");
      setFeedback("Customer record saved.");
    } catch (err: any) {
      setError(err?.message || "Could not save customer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-5">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <CardTitle className="text-base font-semibold text-[#143628]">
            Add Customer (`customers`)
          </CardTitle>
          <CardDescription className="text-xs text-[#3D6652]">
            Register customer details for order logging
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleCreateCustomer}>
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
                htmlFor="customerName"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Customer Name
              </Label>
              <Input
                id="customerName"
                type="text"
                placeholder="e.g., Maria Santos"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A]"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="customerContact"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Contact Number
              </Label>
              <Input
                id="customerContact"
                type="text"
                placeholder="e.g., 09181234567"
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A]"
              />
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="customerEmail"
                className="text-xs font-semibold text-[#183A2B]"
              >
                Email
              </Label>
              <Input
                id="customerEmail"
                type="email"
                placeholder="customer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-10 rounded-lg border-[#B7D2C4] bg-[#EEF5F1] text-sm text-[#14291F] placeholder:text-[#688B7A]"
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              className="h-10 w-full rounded-lg border border-[#2C664C] bg-[#143628] text-sm font-semibold text-[#F1F7F4] hover:bg-[#1E4D39] hover:text-white disabled:opacity-60"
            >
              {submitting ? "Saving Customer..." : "Save Customer"}
            </Button>
          </CardContent>
        </form>
      </Card>

      <Card className="overflow-hidden border-[#B2CFC0] bg-[#F8FBF9] shadow-2xs lg:col-span-7">
        <CardHeader className="border-b border-[#CFE0D7] bg-[#E6F1EB] pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base font-semibold text-[#143628]">
                Customers Directory (`customers`)
              </CardTitle>
              <CardDescription className="text-xs text-[#3D6652]">
                Saved customer IDs and contact records
              </CardDescription>
            </div>
            <span className="rounded-full border border-[#9EC2B0] bg-[#D5E8DE] px-3 py-0.5 text-xs font-semibold text-[#153C2B] tabular-nums">
              {customers.length} customers
            </span>
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {customers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#A5C5B5] bg-[#EEF5F1] p-6 text-center">
              <p className="text-sm font-semibold text-[#194230]">
                No customers listed yet
              </p>
              <p className="mt-1 text-xs text-[#476E5B]">
                Add a customer on the left to generate a `customer_id`.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#DCE9E2]">
              {customers.map((cust, index) => (
                <div
                  key={cust.customer_id ?? `${cust.email}-${index}`}
                  className="flex items-center justify-between py-3 text-sm transition-colors hover:bg-[#ECF5F0]"
                >
                  <div>
                    <p className="font-medium text-[#142B20]">
                      {cust.customer_name}{" "}
                      {cust.customer_id ? `(ID #${cust.customer_id})` : ""}
                    </p>
                    <p className="text-xs text-[#4C7360]">
                      {cust.contact_number} · {cust.email}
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