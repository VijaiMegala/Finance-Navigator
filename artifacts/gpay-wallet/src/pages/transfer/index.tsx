import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListAccounts,
  useListContacts,
  useCreateTransaction,
  getListAccountsQueryKey,
  getGetRecentActivityQueryKey,
  getGetDashboardSummaryQueryKey,
} from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Send } from "lucide-react";

export default function Transfer() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: accounts } = useListAccounts();
  const { data: contacts } = useListContacts();
  const createTransaction = useCreateTransaction();

  const [fromAccountId, setFromAccountId] = useState<string>("");
  const [contactId, setContactId] = useState<string>("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [success, setSuccess] = useState(false);

  const selectedAccount = accounts?.find((a) => a.id === parseInt(fromAccountId));
  const selectedContact = contacts?.find((c) => c.id === parseInt(contactId));
  const parsedAmount = parseFloat(amount);

  const canSubmit = fromAccountId && contactId && parsedAmount > 0 && !isNaN(parsedAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !selectedContact) return;

    createTransaction.mutate(
      {
        data: {
          type: "transfer",
          amount: parsedAmount,
          description: note || `Sent to ${selectedContact.name}`,
          fromAccountId: parseInt(fromAccountId),
          toAccountId: null,
          contactId: parseInt(contactId),
          billId: null,
          category: "Transfer",
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListAccountsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRecentActivityQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setSuccess(true);
        },
        onError: (err: any) => {
          toast({ title: "Transfer failed", description: err?.data?.error ?? "Please try again.", variant: "destructive" });
        },
      }
    );
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 text-center">
        <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold">Transfer Sent</h2>
          <p className="text-muted-foreground mt-1">
            {formatCurrency(parsedAmount)} sent to {selectedContact?.name}
          </p>
        </div>
        <Button className="rounded-xl" onClick={() => { setSuccess(false); setAmount(""); setNote(""); setContactId(""); }}>
          Send Another
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Send Money</h1>
        <p className="text-muted-foreground text-sm mt-0.5">Transfer funds to a contact instantly</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Card data-tool="transfer-from-account">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">From Account</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Select value={fromAccountId} onValueChange={setFromAccountId}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select account" />
              </SelectTrigger>
              <SelectContent>
                {accounts?.map((a) => (
                  <SelectItem key={a.id} value={String(a.id)}>
                    {a.name} — {formatCurrency(a.balance, a.currency)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card data-tool="transfer-recipient">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Recipient</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {contacts?.length ? (
              <div className="grid grid-cols-3 gap-2">
                {contacts.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setContactId(String(c.id))}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                      contactId === String(c.id) ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/30"
                    }`}
                  >
                    <div
                      className="h-10 w-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                      style={{ backgroundColor: c.color ?? "#4285F4" }}
                    >
                      {c.initials}
                    </div>
                    <span className="text-xs font-medium text-center leading-tight line-clamp-2">{c.name.split(" ")[0]}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No contacts yet. Add one in Contacts.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Amount & Note</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div>
              <Label htmlFor="amount" className="sr-only">Amount</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                <Input
                  id="amount"
                  data-tool="transfer-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="pl-7 text-lg font-semibold"
                />
              </div>
              {selectedAccount && parsedAmount > 0 && parsedAmount > selectedAccount.balance && (
                <p className="text-xs text-destructive mt-1">Insufficient funds in selected account</p>
              )}
            </div>
            <div>
              <Label htmlFor="note" className="text-sm text-muted-foreground">Note (optional)</Label>
              <Input
                id="note"
                data-tool="transfer-note"
                placeholder="What's it for?"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          data-tool="transfer-submit"
          className="w-full rounded-xl h-12 text-base font-semibold"
          disabled={!canSubmit || createTransaction.isPending}
        >
          <Send className="h-5 w-5 mr-2" />
          {createTransaction.isPending ? "Sending..." : `Send ${parsedAmount > 0 ? formatCurrency(parsedAmount) : "Money"}`}
        </Button>
      </form>
    </div>
  );
}
