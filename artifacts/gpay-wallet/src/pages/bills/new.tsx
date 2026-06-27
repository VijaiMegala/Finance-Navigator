import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListAccounts, useCreateBill, getListBillsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

const CATEGORIES = ["Utilities", "Entertainment", "Health", "Housing", "Food", "Transport", "Shopping", "Other"];

export default function NewBill() {
  const [, navigate] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: accounts } = useListAccounts();
  const createBill = useCreateBill();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [category, setCategory] = useState("");
  const [provider, setProvider] = useState("");
  const [accountId, setAccountId] = useState<string>("");

  const canSubmit = name && amount && dueDate && category && parseFloat(amount) > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    createBill.mutate(
      {
        data: {
          name,
          amount: parseFloat(amount),
          dueDate,
          category,
          provider: provider || null,
          accountId: accountId ? parseInt(accountId) : null,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListBillsQueryKey() });
          toast({ title: "Bill added successfully" });
          navigate("/bills");
        },
        onError: () => {
          toast({ title: "Failed to add bill", variant: "destructive" });
        },
      }
    );
  };

  return (
    <div className="space-y-6 max-w-lg">
      <div className="flex items-center gap-3">
        <Link href="/bills">
          <Button variant="ghost" size="icon" className="rounded-xl">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Add Bill</h1>
          <p className="text-muted-foreground text-sm mt-0.5">Track a new recurring payment</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Bill Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Bill Name</Label>
              <Input id="name" data-tool="new-bill-name" placeholder="e.g. Electric Bill" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="provider">Provider (optional)</Label>
              <Input id="provider" data-tool="new-bill-provider" placeholder="e.g. Pacific Gas & Electric" value={provider} onChange={(e) => setProvider(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="amount">Amount</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input id="amount" data-tool="new-bill-amount" type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} className="pl-7" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="dueDate">Due Date</Label>
                <Input id="dueDate" data-tool="new-bill-due-date" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Category</Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger data-tool="new-bill-category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((cat) => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Pay from account (optional)</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger data-tool="new-bill-account">
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {accounts?.map((a) => (
                    <SelectItem key={a.id} value={String(a.id)}>{a.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Button type="submit" data-tool="new-bill-submit" className="w-full rounded-xl h-12 text-base font-semibold" disabled={!canSubmit || createBill.isPending}>
          {createBill.isPending ? "Adding..." : "Add Bill"}
        </Button>
      </form>
    </div>
  );
}
