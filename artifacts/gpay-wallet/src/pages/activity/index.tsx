import { useState } from "react";
import { useListTransactions, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, CreditCard, Receipt } from "lucide-react";

const typeConfig = {
  topup: { label: "Income", icon: ArrowDownLeft, bg: "bg-green-100", iconColor: "text-green-600", amountColor: "text-green-600" },
  transfer: { label: "Transfer", icon: ArrowUpRight, bg: "bg-blue-100", iconColor: "text-blue-600", amountColor: "" },
  payment: { label: "Payment", icon: CreditCard, bg: "bg-orange-100", iconColor: "text-orange-600", amountColor: "" },
  bill: { label: "Bill", icon: Receipt, bg: "bg-purple-100", iconColor: "text-purple-600", amountColor: "" },
};

const statusBadge = {
  completed: "bg-green-50 text-green-700 border-green-200",
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  failed: "bg-red-50 text-red-700 border-red-200",
};

export default function Activity() {
  const [tab, setTab] = useState("all");
  const typeFilter = tab === "all" ? undefined : (tab as "transfer" | "bill" | "topup" | "payment");

  const { data: transactions, isLoading } = useListTransactions(
    { type: typeFilter, limit: 50 },
    { query: { queryKey: getListTransactionsQueryKey({ type: typeFilter }) } }
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Activity</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Full transaction history</p>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList data-tool="activity-tabs" className="w-full">
          <TabsTrigger value="all" className="flex-1">All</TabsTrigger>
          <TabsTrigger value="transfer" className="flex-1">Transfers</TabsTrigger>
          <TabsTrigger value="bill" className="flex-1">Bills</TabsTrigger>
          <TabsTrigger value="topup" className="flex-1">Income</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card>
        <CardContent data-tool="activity-list" className="p-0">
          {isLoading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-6 py-4 border-b last:border-0">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-4 w-20" />
                </div>
              ))
            : transactions?.length
            ? transactions.map((tx) => {
                const config = typeConfig[tx.type as keyof typeof typeConfig] ?? typeConfig.payment;
                const Icon = config.icon;
                return (
                  <div key={tx.id} className="flex items-center gap-3 px-6 py-4 border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${config.bg}`}>
                      <Icon className={`h-4 w-4 ${config.iconColor}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium truncate">{tx.description}</p>
                        <span className={`text-xs px-1.5 py-0.5 rounded border font-medium ${statusBadge[tx.status as keyof typeof statusBadge] ?? statusBadge.completed}`}>
                          {tx.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {config.label} · {formatDateTime(tx.createdAt)}
                        {tx.category ? ` · ${tx.category}` : ""}
                      </p>
                    </div>
                    <span className={`text-sm font-semibold shrink-0 ${config.amountColor}`}>
                      {tx.type === "topup" ? "+" : "-"}{formatCurrency(tx.amount, tx.currency)}
                    </span>
                  </div>
                );
              })
            : (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No transactions found</p>
              </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
