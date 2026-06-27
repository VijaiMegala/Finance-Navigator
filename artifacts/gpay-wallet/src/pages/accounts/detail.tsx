import { useParams, Link } from "wouter";
import {
  useGetAccount,
  useListTransactions,
  getGetAccountQueryKey,
  getListTransactionsQueryKey,
} from "@workspace/api-client-react";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, CreditCard } from "lucide-react";

function TransactionRow({ type, description, amount, createdAt }: { type: string; description: string; amount: number; createdAt: string }) {
  const isIncoming = type === "topup";
  return (
    <div className="flex items-center gap-3 px-6 py-3 hover:bg-muted/40 transition-colors">
      <div className={`h-9 w-9 rounded-full flex items-center justify-center ${isIncoming ? "bg-green-100" : "bg-orange-100"}`}>
        {isIncoming
          ? <ArrowDownLeft className="h-4 w-4 text-green-600" />
          : <ArrowUpRight className="h-4 w-4 text-orange-600" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{description}</p>
        <p className="text-xs text-muted-foreground">{formatDateTime(createdAt)}</p>
      </div>
      <span className={`text-sm font-semibold ${isIncoming ? "text-green-600" : ""}`}>
        {isIncoming ? "+" : "-"}{formatCurrency(amount)}
      </span>
    </div>
  );
}

export default function AccountDetail() {
  const { id } = useParams<{ id: string }>();
  const accountId = parseInt(id, 10);

  const { data: account, isLoading: accountLoading } = useGetAccount(accountId, {
    query: { enabled: !!accountId, queryKey: getGetAccountQueryKey(accountId) },
  });

  const { data: transactions, isLoading: txLoading } = useListTransactions(
    { accountId, limit: 20 },
    { query: { enabled: !!accountId, queryKey: getListTransactionsQueryKey({ accountId }) } }
  );

  if (accountLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-40 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!account) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Account not found.</p>
        <Link href="/accounts"><Button variant="link" className="mt-2">Back to accounts</Button></Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/accounts">
          <Button variant="ghost" size="icon" className="rounded-xl">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{account.name}</h1>
          <p className="text-muted-foreground text-sm">{account.accountNumber}</p>
        </div>
      </div>

      <Card data-tool="account-balance-card" style={{ background: `linear-gradient(135deg, ${account.color ?? "#4285F4"}, ${account.color ?? "#4285F4"}cc)` }}>
        <CardContent className="pt-8 pb-8 text-white">
          <p className="text-sm opacity-80 font-medium capitalize">{account.type} Account</p>
          <p className="text-4xl font-bold mt-2 tracking-tight">{formatCurrency(account.balance, account.currency)}</p>
          <div className="flex items-center gap-2 mt-4">
            <CreditCard className="h-4 w-4 opacity-70" />
            <span className="text-sm opacity-80">{account.accountNumber}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="text-base font-semibold">Transaction History</CardTitle>
        </CardHeader>
        <CardContent data-tool="account-transactions" className="p-0 mt-3">
          {txLoading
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
            : transactions?.length
            ? transactions.map((tx) => (
                <TransactionRow key={tx.id} type={tx.type} description={tx.description} amount={tx.amount} createdAt={tx.createdAt} />
              ))
            : <p className="text-center text-muted-foreground py-12 text-sm">No transactions yet</p>}
        </CardContent>
      </Card>
    </div>
  );
}
