import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, transactionsTable, accountsTable } from "@workspace/db";
import {
  CreateTransactionBody,
  CreateTransactionResponse,
  GetTransactionParams,
  GetTransactionResponse,
  ListTransactionsQueryParams,
  ListTransactionsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function serializeTransaction(t: typeof transactionsTable.$inferSelect) {
  return {
    ...t,
    amount: parseFloat(t.amount),
    createdAt: t.createdAt.toISOString(),
  };
}

router.get("/transactions", async (req, res): Promise<void> => {
  const params = ListTransactionsQueryParams.safeParse(req.query);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  let query = db.select().from(transactionsTable).$dynamic();

  if (params.data.type) {
    query = query.where(eq(transactionsTable.type, params.data.type));
  } else if (params.data.accountId) {
    query = query.where(eq(transactionsTable.fromAccountId, params.data.accountId));
  }

  const limit = params.data.limit ?? 50;
  const transactions = await query.orderBy(desc(transactionsTable.createdAt)).limit(limit);

  res.json(ListTransactionsResponse.parse(transactions.map(serializeTransaction)));
});

router.post("/transactions", async (req, res): Promise<void> => {
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  // Handle transfers — debit from source, credit destination
  if (data.type === "transfer" && data.fromAccountId && data.toAccountId) {
    const [fromAccount] = await db.select().from(accountsTable).where(eq(accountsTable.id, data.fromAccountId));
    if (!fromAccount || parseFloat(fromAccount.balance) < data.amount) {
      res.status(400).json({ error: "Insufficient funds" });
      return;
    }

    await db
      .update(accountsTable)
      .set({ balance: String(parseFloat(fromAccount.balance) - data.amount) })
      .where(eq(accountsTable.id, data.fromAccountId));

    const [toAccount] = await db.select().from(accountsTable).where(eq(accountsTable.id, data.toAccountId));
    if (toAccount) {
      await db
        .update(accountsTable)
        .set({ balance: String(parseFloat(toAccount.balance) + data.amount) })
        .where(eq(accountsTable.id, data.toAccountId));
    }
  }

  const [transaction] = await db
    .insert(transactionsTable)
    .values({
      ...data,
      amount: String(data.amount),
    })
    .returning();

  res.status(201).json(CreateTransactionResponse.parse(serializeTransaction(transaction)));
});

router.get("/transactions/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetTransactionParams.safeParse({ id: raw });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [transaction] = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.id, params.data.id));

  if (!transaction) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.json(GetTransactionResponse.parse(serializeTransaction(transaction)));
});

export default router;
