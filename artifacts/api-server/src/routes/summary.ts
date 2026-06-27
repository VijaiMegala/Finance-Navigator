import { Router, type IRouter } from "express";
import { eq, desc, and, gte } from "drizzle-orm";
import { db, accountsTable, transactionsTable, billsTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetSpendingByCategoryResponse,
  GetRecentActivityResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/summary/dashboard", async (_req, res): Promise<void> => {
  const accounts = await db.select().from(accountsTable);
  const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance), 0);

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const thisMonthTx = await db
    .select()
    .from(transactionsTable)
    .where(gte(transactionsTable.createdAt, startOfMonth));

  const monthlyIncome = thisMonthTx
    .filter((t) => t.type === "topup" && t.status === "completed")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const monthlySpending = thisMonthTx
    .filter((t) => (t.type === "payment" || t.type === "bill" || t.type === "transfer") && t.status === "completed")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const pendingBills = await db
    .select()
    .from(billsTable)
    .where(eq(billsTable.status, "pending"));

  const overdueBills = await db
    .select()
    .from(billsTable)
    .where(eq(billsTable.status, "overdue"));

  const allPendingBills = [...pendingBills, ...overdueBills];
  const pendingBillsTotal = allPendingBills.reduce((sum, b) => sum + parseFloat(b.amount), 0);

  const recentTx = await db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(10);

  res.json(GetDashboardSummaryResponse.parse({
    totalBalance,
    monthlyIncome,
    monthlySpending,
    pendingBillsCount: allPendingBills.length,
    pendingBillsTotal,
    recentTransactionCount: recentTx.length,
  }));
});

router.get("/summary/spending", async (_req, res): Promise<void> => {
  const transactions = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.status, "completed"));

  const categoryMap: Record<string, number> = {};
  let total = 0;

  for (const tx of transactions) {
    if (tx.type === "topup") continue;
    const cat = tx.category ?? "Other";
    const amount = parseFloat(tx.amount);
    categoryMap[cat] = (categoryMap[cat] ?? 0) + amount;
    total += amount;
  }

  const colors: Record<string, string> = {
    "Utilities": "#4285F4",
    "Food": "#34A853",
    "Entertainment": "#FBBC05",
    "Transfer": "#EA4335",
    "Other": "#9AA0A6",
    "Bills": "#46BDC6",
    "Shopping": "#FF6D00",
    "Transport": "#AB47BC",
    "Health": "#26A69A",
    "Housing": "#7E57C2",
  };

  const categories = Object.entries(categoryMap)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0,
      color: colors[category] ?? "#9AA0A6",
    }))
    .sort((a, b) => b.amount - a.amount);

  res.json(GetSpendingByCategoryResponse.parse(categories));
});

router.get("/summary/recent-activity", async (_req, res): Promise<void> => {
  const transactions = await db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(20);

  res.json(GetRecentActivityResponse.parse(transactions.map((t) => ({
    ...t,
    amount: parseFloat(t.amount),
    createdAt: t.createdAt.toISOString(),
  }))));
});

export default router;
