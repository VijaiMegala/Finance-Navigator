import { Link } from "wouter";
import { useListAccounts } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Wallet, PiggyBank, CreditCard } from "lucide-react";

const typeIcon = {
  checking: CreditCard,
  savings: PiggyBank,
  wallet: Wallet,
};

const typeLabel = {
  checking: "Checking Account",
  savings: "Savings Account",
  wallet: "Digital Wallet",
};

export default function Accounts() {
  const { data: accounts, isLoading } = useListAccounts();

  const total = accounts?.reduce((sum, a) => sum + a.balance, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Manage your linked accounts</p>
      </div>

      {/* Total Balance */}
      {!isLoading && accounts && (
        <Card data-tool="accounts-total-balance" className="bg-primary text-primary-foreground">
          <CardContent className="pt-6 pb-6">
            <p className="text-sm opacity-80 font-medium">Total Balance</p>
            <p className="text-4xl font-bold mt-1 tracking-tight">{formatCurrency(total)}</p>
            <p className="text-sm opacity-70 mt-2">{accounts.length} account{accounts.length !== 1 ? "s" : ""}</p>
          </CardContent>
        </Card>
      )}

      <div data-tool="accounts-list" className="space-y-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}><CardContent className="pt-5 pb-5"><Skeleton className="h-14 w-full" /></CardContent></Card>
            ))
          : accounts?.map((account) => {
              const Icon = typeIcon[account.type as keyof typeof typeIcon] ?? Wallet;
              return (
                <Link key={account.id} href={`/accounts/${account.id}`}>
                  <Card className="hover:shadow-md transition-all cursor-pointer hover:border-primary/30 active-elevate">
                    <CardContent className="pt-5 pb-5 flex items-center gap-4">
                      <div
                        className="h-12 w-12 rounded-2xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${account.color ?? "#4285F4"}20` }}
                      >
                        <Icon className="h-6 w-6" style={{ color: account.color ?? "#4285F4" }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold">{account.name}</p>
                        <p className="text-sm text-muted-foreground">{typeLabel[account.type as keyof typeof typeLabel]} · {account.accountNumber}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-lg">{formatCurrency(account.balance, account.currency)}</p>
                        <p className="text-xs text-muted-foreground">{account.currency}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
      </div>
    </div>
  );
}
