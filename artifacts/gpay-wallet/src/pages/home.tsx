import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, ArrowDownLeft, TrendingUp, AlertCircle, Send, CreditCard, Plus } from "lucide-react";
import { Link } from "wouter";
import {
  useGetDashboardSummary,
  useGetRecentActivity,
  useGetSpendingByCategory,
  getGetDashboardSummaryQueryKey,
  getGetRecentActivityQueryKey,
} from "@workspace/api-client-react";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function StatCard({ title, value, icon: Icon, trend, color }: { title: string; value: string; icon: React.ElementType; trend?: string; color?: string }) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-medium">{title}</p>
            <p className="text-2xl font-bold mt-1 tracking-tight">{value}</p>
            {trend && <p className="text-xs text-muted-foreground mt-1">{trend}</p>}
          </div>
          <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color ?? "bg-primary/10"}`}>
            <Icon className="h-5 w-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TransactionIcon({ type }: { type: string }) {
  if (type === "topup") return <div className="h-9 w-9 rounded-full bg-green-100 flex items-center justify-center"><ArrowDownLeft className="h-4 w-4 text-green-600" /></div>;
  if (type === "transfer") return <div className="h-9 w-9 rounded-full bg-blue-100 flex items-center justify-center"><ArrowUpRight className="h-4 w-4 text-blue-600" /></div>;
  return <div className="h-9 w-9 rounded-full bg-orange-100 flex items-center justify-center"><CreditCard className="h-4 w-4 text-orange-600" /></div>;
}

export default function Home() {
  const { data: summary, isLoading: summaryLoading } = useGetDashboardSummary();
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity();
  const { data: spending } = useGetSpendingByCategory();

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Welcome back to PayFlow</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <Link href="/transfer">
          <Button data-tool="dashboard-send" className="flex items-center gap-2 rounded-xl">
            <Send className="h-4 w-4" />
            Send Money
          </Button>
        </Link>
        <Link href="/bills">
          <Button data-tool="dashboard-bills" variant="outline" className="flex items-center gap-2 rounded-xl">
            <CreditCard className="h-4 w-4" />
            Pay Bills
          </Button>
        </Link>
        <Link href="/accounts">
          <Button data-tool="dashboard-accounts" variant="outline" className="flex items-center gap-2 rounded-xl">
            <Plus className="h-4 w-4" />
            Accounts
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {summaryLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}><CardContent className="pt-6"><Skeleton className="h-16 w-full" /></CardContent></Card>
          ))
        ) : summary ? (
          <>
            <StatCard
              title="Total Balance"
              value={formatCurrency(summary.totalBalance)}
              icon={TrendingUp}
              trend="Across all accounts"
              color="bg-primary/10"
            />
            <StatCard
              title="Monthly Income"
              value={formatCurrency(summary.monthlyIncome)}
              icon={ArrowDownLeft}
              trend="This month"
              color="bg-green-100"
            />
            <StatCard
              title="Monthly Spending"
              value={formatCurrency(summary.monthlySpending)}
              icon={ArrowUpRight}
              trend="This month"
              color="bg-orange-100"
            />
          </>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Recent Activity */}
        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
            <Link href="/activity">
              <Button variant="ghost" size="sm" className="text-primary text-xs">View all</Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-1 p-0 pb-4">
            {activityLoading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3 px-6 py-3">
                    <Skeleton className="h-9 w-9 rounded-full" />
                    <div className="flex-1 space-y-1.5">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))
              : activity?.slice(0, 6).map((tx) => (
                  <div key={tx.id} className="flex items-center gap-3 px-6 py-3 hover:bg-muted/40 transition-colors">
                    <TransactionIcon type={tx.type} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(tx.createdAt)}</p>
                    </div>
                    <span className={`text-sm font-semibold ${tx.type === "topup" ? "text-green-600" : "text-foreground"}`}>
                      {tx.type === "topup" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
          </CardContent>
        </Card>

        {/* Spending by Category */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Spending Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {spending?.slice(0, 5).map((cat) => (
              <div key={cat.category} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{cat.category}</span>
                  <span className="text-muted-foreground">{formatCurrency(cat.amount)}</span>
                </div>
                <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${cat.percentage}%`, backgroundColor: cat.color ?? "#4285F4" }}
                  />
                </div>
              </div>
            ))}
            {!spending?.length && (
              <p className="text-sm text-muted-foreground text-center py-6">No spending data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Pending Bills Alert */}
      {summary && summary.pendingBillsCount > 0 && (
        <Card data-tool="dashboard-pending-bills" className="border-orange-200 bg-orange-50">
          <CardContent className="pt-4 pb-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="h-5 w-5 text-orange-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-orange-900">
                  {summary.pendingBillsCount} bill{summary.pendingBillsCount > 1 ? "s" : ""} pending
                </p>
                <p className="text-xs text-orange-700">Total due: {formatCurrency(summary.pendingBillsTotal)}</p>
              </div>
            </div>
            <Link href="/bills">
              <Button size="sm" className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl shrink-0">
                Pay Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
