import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import {
  useListBills,
  usePayBill,
  getListBillsQueryKey,
  getGetDashboardSummaryQueryKey,
  getGetRecentActivityQueryKey,
  getListAccountsQueryKey,
} from "@workspace/api-client-react";
import { formatCurrency, formatDate } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Plus, AlertCircle, Clock, CheckCircle2, Zap } from "lucide-react";

const statusConfig = {
  pending: { label: "Pending", color: "bg-blue-50 text-blue-700 border-blue-200", icon: Clock },
  overdue: { label: "Overdue", color: "bg-red-50 text-red-700 border-red-200", icon: AlertCircle },
  paid: { label: "Paid", color: "bg-green-50 text-green-700 border-green-200", icon: CheckCircle2 },
};

export default function Bills() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState("all");
  const [payingId, setPayingId] = useState<number | null>(null);
  const payBill = usePayBill();

  const statusFilter = tab === "all" ? undefined : (tab as "pending" | "paid" | "overdue");
  const { data: bills, isLoading } = useListBills(
    { status: statusFilter },
    { query: { queryKey: getListBillsQueryKey({ status: statusFilter }) } }
  );

  const handlePay = (id: number) => {
    setPayingId(id);
    payBill.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListAccountsQueryKey() });
          toast({ title: "Bill paid successfully" });
          setPayingId(null);
        },
        onError: (err: any) => {
          toast({ title: "Payment failed", description: err?.data?.error ?? "Please try again.", variant: "destructive" });
          setPayingId(null);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Bills</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Track and pay your bills</p>
        </div>
        <Link href="/bills/new">
          <Button data-tool="bills-add-btn" className="rounded-xl flex items-center gap-2">
            <Plus className="h-4 w-4" />
            Add Bill
          </Button>
        </Link>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList data-tool="bills-tabs" className="w-full">
          <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
          <TabsTrigger value="pending" className="flex-1">Pending</TabsTrigger>
          <TabsTrigger value="overdue" className="flex-1">Overdue</TabsTrigger>
          <TabsTrigger value="paid" className="flex-1">Paid</TabsTrigger>
        </TabsList>
      </Tabs>

      <div data-tool="bills-list" className="space-y-3">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}><CardContent className="pt-5 pb-5"><Skeleton className="h-14 w-full" /></CardContent></Card>
            ))
          : bills?.length
          ? bills.map((bill) => {
              const status = statusConfig[bill.status as keyof typeof statusConfig] ?? statusConfig.pending;
              const StatusIcon = status.icon;
              return (
                <Card key={bill.id} className={`${bill.status === "overdue" ? "border-red-200" : ""}`}>
                  <CardContent className="pt-5 pb-5 flex items-center gap-4">
                    <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${status.color}`}>
                      <StatusIcon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold">{bill.name}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${status.color}`}>{status.label}</span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {bill.provider ? `${bill.provider} · ` : ""}{bill.category} · Due {formatDate(bill.dueDate)}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-lg">{formatCurrency(bill.amount, bill.currency)}</p>
                      {bill.status !== "paid" && (
                        <Button
                          size="sm"
                          className="mt-1 rounded-xl"
                          disabled={payingId === bill.id}
                          onClick={() => handlePay(bill.id)}
                        >
                          <Zap className="h-3.5 w-3.5 mr-1" />
                          {payingId === bill.id ? "Paying..." : "Pay"}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          : (
            <div className="text-center py-16">
              <CheckCircle2 className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No bills in this category</p>
              <Link href="/bills/new">
                <Button variant="link" className="mt-1">Add a bill</Button>
              </Link>
            </div>
          )}
      </div>
    </div>
  );
}
